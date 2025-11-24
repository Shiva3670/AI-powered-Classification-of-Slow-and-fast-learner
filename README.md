# EduAI Platform Database Setup

This project includes a MySQL database setup for storing teacher and student registration data.

## Prerequisites

- MySQL Workbench installed
- Node.js installed
- MySQL server running

## Database Setup

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Open the `database_schema.sql` file in this directory
4. Execute the SQL script to create the database and tables

## Server Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Update the MySQL connection details in `server.js`:
   - Change `user` to your MySQL username
   - Change `password` to your MySQL password

3. Start the server:
   ```bash
   npm start
   ```

The server will run on http://localhost:3001

## API Endpoints

### Teacher Registration
- POST `/api/teacher/register`
- Body: `{ fullName, email, password, subject, experience, qualification }`

### Student Registration
- POST `/api/student/register`
- Body: `{ fullName, email, password, mobile, class }`

### Teacher Login
- POST `/api/teacher/login`
- Body: `{ email, password }`

### Student Login
- POST `/api/student/login`
- Body: `{ email, password }`

## Database Tables

### teachers
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- full_name (VARCHAR(255))
- email (VARCHAR(255), UNIQUE)
- password (VARCHAR(255))
- subject_specialization (VARCHAR(255))
- years_experience (INT)
- qualification (VARCHAR(255))
- created_at (TIMESTAMP)

### students
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- full_name (VARCHAR(255))
- email (VARCHAR(255), UNIQUE)
- password (VARCHAR(255))
- mobile (VARCHAR(20))
- class (VARCHAR(50))
- created_at (TIMESTAMP)
