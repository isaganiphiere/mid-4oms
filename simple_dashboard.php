<?php
include_once 'includes/auth.php';
requireAuth();
?>

<!DOCTYPE html>
<html>
<head>
    <title>Simple Dashboard Test</title>
    <style>
        .tab { padding: 10px; margin: 5px; cursor: pointer; }
        .active { background: blue; color: white; }
        .content { display: none; padding: 20px; border: 1px solid #ccc; }
        .content.active { display: block; }
    </style>
</head>
<body>
    <h1>Simple Dashboard Test</h1>
    
    <button class="tab active" onclick="showTab('tab1')">Tab 1</button>
    <button class="tab" onclick="showTab('tab2')">Tab 2</button>
    <button class="tab" onclick="showTab('tab3')">Tab 3</button>
    
    <div id="tab1" class="content active">Content 1</div>
    <div id="tab2" class="content">Content 2</div>
    <div id="tab3" class="content">Content 3</div>

    <script>
        function showTab(tabName) {
            console.log('Showing tab:', tabName);
            
            // Hide all content
            document.querySelectorAll('.content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Remove active from all tabs
            document.querySelectorAll('.tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected content and activate tab
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
        }
        
        console.log('Simple dashboard loaded');
    </script>
</body>
</html>