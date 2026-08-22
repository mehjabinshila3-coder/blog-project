# Blog Application

A console-based blog application built with Node.js, JavaScript, and MySQL.

## Features

### Reader

- View all available blogs without logging in.
- Search blogs by blog ID or title.

### User

- Register and log in.
- View personal blogs.
- Create, search, update, and delete personal blogs.
- Log out.

### Admin

- View all users.
- View all blogs.
- Search blogs by ID or title.
- Activate or deactivate users.
- Delete users and blogs.

## Project Setup

### Requirements

- Node.js
- MySQL
- DBeaver, MySQL Workbench, or another MySQL client

### Install Dependencies

Open a terminal in the `blog-project` folder and run:

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file by copying `.env.example`:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=blogdb
```

Do not upload `.env` to GitHub.

### Create the Database

Open `schema.sql` in DBeaver or MySQL Workbench and execute the complete script. It creates:

- The `blogdb` database
- The `users` table
- The `blogs` table
- A one-to-many relationship between users and blogs

### Run the Application

```bash
node index.js
```

## Admin Account

Register a normal user first. Then run this query in MySQL to make that user an admin:

```sql
UPDATE blogdb.users
SET role = 'admin'
WHERE email = 'your_email@example.com';
```

## Database Relationship

One user can create multiple blogs. Each blog belongs to one user through the `blogs.userId` foreign key.

## Demo Video

Add the complete project demonstration video link here:

`[https://drive.google.com/file/d/1HOryeoc0PCJeP3qgQeywbTm9oYEYfD0Y/view?usp=sharing]`
