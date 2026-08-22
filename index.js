const readline = require('readline');
const pool = require('./db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function showMainMenu() {
    console.log("\n--- BLOG APPLICATION ---");
    console.log("1. View All Blogs");
    console.log("2. Login");
    console.log("3. Register");
    console.log("4. Exit");
    
    rl.question("Choose an option: ", (answer) => {
        switch(answer.trim()) {
            case '1':
                viewAllBlogs();
                break;
            case '2':
                loginUser();
                break;
            case '3':
                registerUser();
                break;
            case '4':
                rl.close();
                break;
            default:
                console.log("Invalid option!");
                showMainMenu();
        }
    });
}

// 1. View All Blogs (Reader Journey)
async function viewAllBlogs() {
    try {
        const [rows] = await pool.query('SELECT blogs.*, users.firstname, users.lastname FROM blogs JOIN users ON blogs.userId = users.id');
        if (rows.length === 0) {
            console.log("\nNo blogs are found.");
        } else {
            console.log("\n--- ALL BLOGS ---");
            rows.forEach(blog => {
                console.log(`ID: ${blog.id} | Title: ${blog.blogTitle} | Category: ${blog.category} | Author: ${blog.firstname} ${blog.lastname}`);
                console.log(`Content: ${blog.blog}\n-------------------`);
            });
        }
    } catch (err) {
        console.error("Error fetching blogs: ", err.message);
    }
    showMainMenu();
}

// 3. Register User
function registerUser() {
    rl.question("Enter First Name: ", (firstname) => {
        rl.question("Enter Last Name: ", (lastname) => {
            rl.question("Enter Email: ", (email) => {
                rl.question("Enter Password: ", async (password) => {
                    try {
                        const query = 'INSERT INTO users (firstname, lastname, email, password) VALUES (?, ?, ?, ?)';
                        await pool.query(query, [firstname, lastname, email, password]);
                        console.log("\nRegistration successful!");
                    } catch (err) {
                        console.error("Registration failed: ", err.message);
                    }
                    showMainMenu();
                });
            });
        });
    });
}

// 2. Login User
function loginUser() {
    rl.question("Enter Email: ", (email) => {
        rl.question("Enter Password: ", async (password) => {
            try {
                const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
                
                if (rows.length === 0) {
                    console.log("\nInvalid email or password!");
                    showMainMenu();
                    return;
                }

                const user = rows[0];

                // Check if user is active (Assignment Requirement)
                if (!user.isActive) {
                    console.log("\nUser is deactivated");
                    showMainMenu();
                    return;
                }

                console.log(`\nLogin successful! Welcome, ${user.firstname} (${user.role})`);

                if (user.role === 'admin') {
                    showAdminMenu(user);
                } else {
                    showUserMenu(user);
                }

            } catch (err) {
                console.error("Login error: ", err.message);
                showMainMenu();
            }
        });
    });
}

// User Console Menu
function showUserMenu(user) {
    console.log(`\n--- User Console (${user.firstname}) ---`);
    console.log("1. View Your Blogs");
    console.log("2. Search Blog by ID/Title");
    console.log("3. Create Blog");
    console.log("4. Update Blog");
    console.log("5. Delete Blog");
    console.log("6. Logout");

    rl.question("Choose an option: ", async (answer) => {
        switch(answer.trim()) {
            case '1':
                await viewUserBlogs(user.id);
                showUserMenu(user);
                break;
            case '2':
                searchBlog();
                break;
            case '3':
                createBlog(user);
                break;
            case '4':
                updateBlog(user);
                break;
            case '5':
                deleteBlog(user);
                break;
            case '6':
                showMainMenu();
                break;
            default:
                console.log("Invalid option!");
                showUserMenu(user);
        }
    });
}

// View User's Own Blogs
async function viewUserBlogs(userId) {
    try {
        const [rows] = await pool.query('SELECT * FROM blogs WHERE userId = ?', [userId]);
        if (rows.length === 0) {
            console.log("\nNo blogs are found");
        } else {
            console.log("\n--- YOUR BLOGS ---");
            rows.forEach(blog => {
                console.log(`ID: ${blog.id} | Title: ${blog.blogTitle} | Category: ${blog.category}`);
                console.log(`Content: ${blog.blog}\n-------------------`);
            });
        }
    } catch (err) {
        console.error("Error: ", err.message);
    }
}

// Create Blog
function createBlog(user) {
    rl.question("Enter Blog Title: ", (blogTitle) => {
        rl.question("Enter Blog Content: ", (blog) => {
            rl.question("Enter Category: ", async (category) => {
                try {
                    await pool.query('INSERT INTO blogs (userId, blogTitle, blog, category) VALUES (?, ?, ?, ?)', [user.id, blogTitle, blog, category]);
                    console.log("\nBlog created successfully!");
                } catch (err) {
                    console.error("Error creating blog: ", err.message);
                }
                showUserMenu(user);
            });
        });
    });
}

// Search Blog by ID or Title
function searchBlog() {
    rl.question("Enter Blog ID or Title to search: ", async (keyword) => {
        try {
            const query = 'SELECT blogs.*, users.firstname, users.lastname FROM blogs JOIN users ON blogs.userId = users.id WHERE blogs.id = ? OR blogs.blogTitle LIKE ?';
            const [rows] = await pool.query(query, [keyword, `%${keyword}%`]);
            
            if (rows.length === 0) {
                console.log("\nNo blogs found.");
            } else {
                console.log("\n--- SEARCH RESULTS ---");
                rows.forEach(blog => {
                    console.log(`ID: ${blog.id} | Title: ${blog.blogTitle} | Category: ${blog.category} | Author: ${blog.firstname} ${blog.lastname}`);
                    console.log(`Content: ${blog.blog}\n-------------------`);
                });
            }
        } catch (err) {
            console.error("Error searching blog: ", err.message);
        }
        showMainMenu();
    });
}

// Update Blog
function updateBlog(user) {
    rl.question("Enter Blog ID to update: ", (blogId) => {
        rl.question("Enter New Title: ", (blogTitle) => {
            rl.question("Enter New Content: ", (blogContent) => {
                rl.question("Enter New Category: ", async (category) => {
                    try {
                        const [result] = await pool.query('UPDATE blogs SET blogTitle = ?, blog = ?, category = ? WHERE id = ? AND userId = ?', [blogTitle, blogContent, category, blogId, user.id]);
                        if (result.affectedRows === 0) {
                            console.log("\nBlog not found or you do not have permission to update it.");
                        } else {
                            console.log("\nBlog updated successfully!");
                        }
                    } catch (err) {
                        console.error("Error updating blog: ", err.message);
                    }
                    showUserMenu(user);
                });
            });
        });
    });
}

// Delete Blog
function deleteBlog(user) {
    rl.question("Enter Blog ID to delete: ", async (blogId) => {
        try {
            const [result] = await pool.query('DELETE FROM blogs WHERE id = ? AND userId = ?', [blogId, user.id]);
            if (result.affectedRows === 0) {
                console.log("\nBlog not found or you do not have permission to delete it.");
            } else {
                console.log("\nBlog deleted successfully!");
            }
        } catch (err) {
            console.error("Error deleting blog: ", err.message);
        }
        showUserMenu(user);
    });
}

// Admin Console Menu
function showAdminMenu(user) {
    console.log(`\n--- Admin Console (${user.firstname}) ---`);
    console.log("1. View All Users");
    console.log("2. View All Blogs");
    console.log("3. Search Blog by ID/Title");
    console.log("4. Update User Status (Activate/Deactivate)");
    console.log("5. Delete User");
    console.log("6. Delete Blog");
    console.log("7. Logout");

    rl.question("Choose an option: ", async (answer) => {
        switch(answer.trim()) {
            case '1':
                await allUsers();
                showAdminMenu(user);
                break;
            case '2':
                await allUsersBlog();
                showAdminMenu(user);
                break;
            case '3':
                searchBlog();
                break;
            case '4':
                updateUserStatus(user);
                break;
            case '5':
                deleteUser(user);
                break;
            case '6':
                adminDeleteBlog(user);
                break;
            case '7':
                showMainMenu();
                break;
            default:
                console.log("Invalid option!");
                showAdminMenu(user);
        }
    });
}

// Admin: View All Users
async function allUsers() {
    try {
        const [rows] = await pool.query('SELECT id, firstname, lastname, email, isActive, role FROM users');
        console.log("\n--- ALL USERS ---");
        rows.forEach(u => {
            console.log(`ID: ${u.id} | Name: ${u.firstname} ${u.lastname} | Email: ${u.email} | Active: ${u.isActive} | Role: ${u.role}`);
        });
    } catch (err) {
        console.error("Error: ", err.message);
    }
}

// Admin: View All Blogs
async function allUsersBlog() {
    try {
        const [rows] = await pool.query('SELECT blogs.*, users.firstname FROM blogs JOIN users ON blogs.userId = users.id');
        console.log("\n--- ALL USERS BLOGS ---");
        rows.forEach(b => {
            console.log(`ID: ${b.id} | Title: ${b.blogTitle} | Author: ${b.firstname}`);
        });
    } catch (err) {
        console.error("Error: ", err.message);
    }
}

// Admin: Update User Status
function updateUserStatus(user) {
    rl.question("Enter User ID to update status: ", (userId) => {
        rl.question("Set isActive (1 for true, 0 for false): ", async (status) => {
            try {
                await pool.query('UPDATE users SET isActive = ? WHERE id = ?', [status, userId]);
                console.log("\nUser status updated successfully!");
            } catch (err) {
                console.error("Error: ", err.message);
            }
            showAdminMenu(user);
        });
    });
}

// Admin: Delete User
function deleteUser(user) {
    rl.question("Enter User ID to delete: ", async (userId) => {
        try {
            await pool.query('DELETE FROM users WHERE id = ?', [userId]);
            console.log("\nUser deleted successfully!");
        } catch (err) {
            console.error("Error: ", err.message);
        }
        showAdminMenu(user);
    });
}

// Admin: Delete Blog
function adminDeleteBlog(user) {
    rl.question("Enter Blog ID to delete: ", async (blogId) => {
        try {
            await pool.query('DELETE FROM blogs WHERE id = ?', [blogId]);
            console.log("\nBlog deleted successfully!");
        } catch (err) {
            console.error("Error: ", err.message);
        }
        showAdminMenu(user);
    });
}

showMainMenu();