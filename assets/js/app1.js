// User Management Functions (Super Admin Only)
async function loadUsers() {
    if(userRole !== 'superadmin') {
        console.log('User management: Access denied');
        return;
    }
    
    console.log('Loading users...');
    
    try {
        const response = await fetch(API_BASE + '/users');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const users = await response.json();
        
        console.log('Users loaded:', users);
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Created By</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        if (Array.isArray(users) && users.length > 0) {
            users.forEach(user => {
                const statusClass = user.is_active ? 'status-active' : 'status-suspended';
                const statusText = user.is_active ? 'Active' : 'Suspended';
                const roleClass = user.role === 'superadmin' ? 'role-superadmin' : 'role-cashier';
                
                html += `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td><span class="role-badge ${roleClass}">${user.role}</span></td>
                        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                        <td>${user.created_by_name || 'System'}</td>
                        <td>
                            <button class="btn btn-warning" onclick="editUser(${user.id})">Edit</button>
                            ${user.role !== 'superadmin' ? `
                                <button class="btn ${user.is_active ? 'btn-danger' : 'btn-success'}" 
                                        onclick="toggleUserStatus(${user.id}, ${user.is_active})">
                                    ${user.is_active ? 'Suspend' : 'Activate'}
                                </button>
                                <button class="btn btn-info" onclick="changeUserPassword(${user.id})">Change Password</button>
                            ` : ''}
                        </td>
                    </tr>
                `;
            });
        } else {
            html += `<tr><td colspan="7" style="text-align: center;">No users found</td></tr>`;
        }
        
        html += `</tbody></table>`;
        document.getElementById('usersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersTable').innerHTML = '<p>Error loading users: ' + error.message + '</p>';
    }
}

// Show User Modal
function showUserModal(user = null) {
    if(userRole !== 'superadmin') return;
    
    const modal = document.getElementById('userModal');
    const title = document.getElementById('userModalTitle');
    
    if (user) {
        title.textContent = 'Edit User';
        document.getElementById('userId').value = user.id;
        document.getElementById('userUsername').value = user.username;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userIsActive').checked = user.is_active;
        document.getElementById('userPassword').required = false;
        document.getElementById('userPassword').placeholder = 'Leave blank to keep current password';
    } else {
        title.textContent = 'Add User';
        document.getElementById('userForm').reset();
        document.getElementById('userPassword').required = true;
        document.getElementById('userPassword').placeholder = 'Enter password';
    }
    
    modal.style.display = 'block';
}

function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
}

// User Form Submission
document.getElementById('userForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    if(userRole !== 'superadmin') return;
    
    const userId = document.getElementById('userId').value;
    const userData = {
        username: document.getElementById('userUsername').value.trim(),
        email: document.getElementById('userEmail').value.trim(),
        role: document.getElementById('userRole').value,
        is_active: document.getElementById('userIsActive').checked
    };
    
    const password = document.getElementById('userPassword').value;
    if(password || !userId) {
        userData.password = password;
    }
    
    console.log('Submitting user data:', userData);
    
    // Validation
    if(!userData.username || !userData.email) {
        alert('Username and email are required!');
        return;
    }
    
    if(!userId && !userData.password) {
        alert('Password is required for new users!');
        return;
    }
    
    if(userData.password && userData.password.length < 6) {
        alert('Password must be at least 6 characters long!');
        return;
    }
    
    try {
        const url = userId ? 
            `${API_BASE}/users/${userId}` : 
            `${API_BASE}/users`;
            
        const method = userId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'Failed to save user');
        }
        
        alert(result.message);
        
        if (response.ok) {
            closeUserModal();
            loadUsers();
            loadDashboard();
        }
    } catch (error) {
        console.error('Error saving user:', error);
        alert('Error saving user: ' + error.message);
    }
});

// Edit User
async function editUser(id) {
    if(userRole !== 'superadmin') return;
    
    try {
        const response = await fetch(`${API_BASE}/users/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const user = await response.json();
        showUserModal(user);
    } catch (error) {
        console.error('Error loading user:', error);
        alert('Error loading user: ' + error.message);
    }
}

// Toggle User Status
async function toggleUserStatus(id, currentStatus) {
    if(userRole !== 'superadmin') return;
    
    const action = currentStatus ? 'suspend' : 'activate';
    if(confirm(`Are you sure you want to ${action} this user?`)) {
        try {
            const response = await fetch(`${API_BASE}/users/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !currentStatus })
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to update user status');
            }
            
            alert(result.message);
            loadUsers();
            loadDashboard();
        } catch (error) {
            console.error('Error updating user status:', error);
            alert('Error updating user status: ' + error.message);
        }
    }
}

// Change User Password
async function changeUserPassword(id) {
    if(userRole !== 'superadmin') return;
    
    const newPassword = prompt('Enter new password (min 6 characters):');
    if (newPassword && newPassword.length >= 6) {
        try {
            const response = await fetch(`${API_BASE}/users/${id}/password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ new_password: newPassword })
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to change password');
            }
            
            alert(result.message);
        } catch (error) {
            console.error('Error changing password:', error);
            alert('Error changing password: ' + error.message);
        }
    } else if (newPassword) {
        alert('Password must be at least 6 characters long!');
    }
}