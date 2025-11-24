const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const app = express();
const port = 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from src directory
app.use(express.static('src'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'video/mp4',
            'video/avi',
            'video/mov',
            'text/plain',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, PPT, PPTX, MP4, AVI, MOV, TXT, DOC, DOCX files are allowed.'), false);
        }
    }
});

// MySQL connection (connect without database first to create it if needed)
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Replace with your MySQL username
    password: 'root', // Replace with your MySQL password
});

// Connect to MySQL and create database if needed
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL server');

    // Create database if it doesn't exist
    db.query('CREATE DATABASE IF NOT EXISTS eduai_platform', (err) => {
        if (err) {
            console.error('Error creating database:', err);
            return;
        }
        console.log('Database created or already exists');

        // Switch to use the database
        db.query('USE eduai_platform', (err) => {
            if (err) {
                console.error('Error switching to database:', err);
                return;
            }
            console.log('Switched to eduai_platform database');
        });
    });
});

// Helper function to run Python scripts
function runPythonScript(scriptPath, args = []) {
    return new Promise((resolve, reject) => {
        console.log(`Running Python script: ${scriptPath} with args:`, args);
        
        const pythonProcess = spawn('python', [scriptPath, ...args], {
            cwd: path.join(__dirname, 'src/pages/AIQuestiongen')
        });
        
        let outputData = '';
        let errorData = '';

        pythonProcess.stdout.on('data', (data) => {
            outputData += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorData += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorData);
                reject(new Error(`Python script exited with code ${code}: ${errorData}`));
                return;
            }

            try {
                const result = JSON.parse(outputData);
                resolve(result);
            } catch (error) {
                console.error('JSON parsing error:', error);
                console.error('Raw output:', outputData);
                reject(new Error('Failed to parse Python script output as JSON'));
            }
        });

        pythonProcess.on('error', (error) => {
            reject(error);
        });
    });
}

// API endpoints

// Register teacher
app.post('/api/teacher/register', (req, res) => {
    const { fullName, email, password, subject, experience, qualification } = req.body;
    const sql = 'INSERT INTO teachers (full_name, email, password, subject_specialization, years_experience, qualification) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [fullName, email, password, subject, experience, qualification], (err, result) => {
        if (err) {
            console.error('Error registering teacher:', err);
            return res.status(500).json({ error: 'Failed to register teacher' });
        }
        res.json({ message: 'Teacher registered successfully', id: result.insertId });
    });
});

// Teacher login
app.post('/api/teacher/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT id, full_name, email, subject_specialization, years_experience, qualification FROM teachers WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error('Error logging in teacher:', err);
            return res.status(500).json({ error: 'Login failed' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const user = results[0];
        res.json({ message: 'Login successful', user });
    });
});

// Student login
app.post('/api/student/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT id, full_name, email, mobile, class FROM students WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error('Error logging in student:', err);
            return res.status(500).json({ error: 'Login failed' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const user = results[0];
        res.json({ message: 'Login successful', user });
    });
});

// Register student
app.post('/api/student/register', (req, res) => {
    const { fullName, email, password, mobile, class: studentClass } = req.body;
    const sql = 'INSERT INTO students (full_name, email, password, mobile, class) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [fullName, email, password, mobile, studentClass], (err, result) => {
        if (err) {
            console.error('Error registering student:', err);
            return res.status(500).json({ error: 'Failed to register student' });
        }
        res.json({ message: 'Student registered successfully', id: result.insertId });
    });
});

// Get student marks
app.get('/api/student/:id/marks', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT id, subject, marks, created_at FROM marks WHERE student_id = ? ORDER BY created_at ASC';
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Error fetching marks:', err);
            return res.status(500).json({ error: 'Failed to fetch marks' });
        }
        res.json(results);
    });
});

// Add marks for a student
app.post('/api/marks', (req, res) => {
    const { studentId, subject, marks } = req.body;
    const sql = 'INSERT INTO marks (student_id, subject, marks) VALUES (?, ?, ?)';
    db.query(sql, [studentId, subject, marks], (err, result) => {
        if (err) {
            console.error('Error adding marks:', err);
            return res.status(500).json({ error: 'Failed to add marks' });
        }
        res.json({ message: 'Marks added successfully', id: result.insertId });
    });
});

// Get teacher stats
app.get('/api/teacher/stats', (req, res) => {
    // Get total students
    const totalStudentsSql = 'SELECT COUNT(*) as totalStudents FROM students';
    // Get total marks and calculate average performance
    const avgPerformanceSql = 'SELECT AVG(marks) as avgPerformance FROM marks';
    // Get active classes (courses)
    const activeClassesSql = 'SELECT COUNT(*) as activeClasses FROM courses';

    Promise.all([
        new Promise((resolve, reject) => {
            db.query(totalStudentsSql, (err, results) => {
                if (err) reject(err);
                else resolve(results[0].totalStudents);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(avgPerformanceSql, (err, results) => {
                if (err) reject(err);
                else resolve(Math.round(results[0].avgPerformance || 0));
            });
        }),
        new Promise((resolve, reject) => {
            db.query(activeClassesSql, (err, results) => {
                if (err) reject(err);
                else resolve(results[0].activeClasses);
            });
        })
    ]).then(([totalStudents, avgPerformance, activeClasses]) => {
        res.json({
            totalStudents,
            activeClasses,
            pendingAssignments: 23, // Placeholder - could be calculated from assignments table if exists
            avgPerformance
        });
    }).catch(err => {
        console.error('Error fetching teacher stats:', err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    });
});

// Get teacher classes
app.get('/api/teacher/classes', (req, res) => {
    const sql = `
        SELECT
            c.id,
            c.course_name as name,
            t.subject_specialization as subject,
            COUNT(DISTINCT m.student_id) as students,
            AVG(m.marks) as avg_marks
        FROM courses c
        LEFT JOIN teachers t ON c.teacher_id = t.id
        LEFT JOIN marks m ON m.student_id IN (
            SELECT id FROM students WHERE class = c.course_name
        )
        GROUP BY c.id, c.course_name, t.subject_specialization
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching classes:', err);
            return res.status(500).json({ error: 'Failed to fetch classes' });
        }
        // Transform data for frontend
        const classes = results.map(cls => ({
            name: cls.name,
            subject: cls.subject,
            students: cls.students || 0,
            progress: Math.round(cls.avg_marks || 0)
        }));
        res.json(classes);
    });
});

// Get teacher activities (recent marks added)
app.get('/api/teacher/activities', (req, res) => {
    const sql = `
        SELECT
            m.id,
            s.full_name as student,
            m.subject,
            m.marks,
            m.created_at,
            'submitted assignment' as activity
        FROM marks m
        JOIN students s ON m.student_id = s.id
        ORDER BY m.created_at DESC
        LIMIT 10
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching activities:', err);
            return res.status(500).json({ error: 'Failed to fetch activities' });
        }
        // Transform for frontend
        const activities = results.map(activity => ({
            student: activity.student,
            activity: `scored ${activity.marks}% in ${activity.subject}`,
            time: new Date(activity.created_at).toLocaleDateString(),
            type: 'submission'
        }));
        res.json(activities);
    });
});

// Get teacher schedule (placeholder - could be from a schedule table)
app.get('/api/teacher/schedule', (req, res) => {
    // For now, return sample schedule data
    // In a real app, this would come from a schedule table
    const schedule = [
        {
            time: '9:00 AM',
            class: 'Advanced Mathematics',
            duration: '2 hours',
            type: 'lecture'
        },
        {
            time: '11:00 AM',
            class: 'Physics Lab',
            duration: '3 hours',
            type: 'lab'
        },
        {
            time: '2:00 PM',
            class: 'Web Development',
            duration: '1.5 hours',
            type: 'lecture'
        },
        {
            time: '4:00 PM',
            class: 'Office Hours',
            duration: '1 hour',
            type: 'office-hours'
        }
    ];
    res.json(schedule);
});

// Get students grouped by subject and classification
app.get('/api/students/classification', (req, res) => {
    const sql = `
        SELECT
            m.subject,
            s.full_name,
            s.class,
            AVG(m.marks) as avg_marks,
            CASE
                WHEN AVG(m.marks) >= 75 THEN 'Fast Learner'
                WHEN AVG(m.marks) >= 50 THEN 'Medium Learner'
                ELSE 'Slow Learner'
            END as classification
        FROM marks m
        JOIN students s ON m.student_id = s.id
        GROUP BY m.subject, s.id, s.full_name, s.class
        ORDER BY m.subject, avg_marks DESC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching student classification:', err);
            return res.status(500).json({ error: 'Failed to fetch student classification' });
        }

        // Group by subject and classification
        const groupedData = {};
        results.forEach(row => {
            if (!groupedData[row.subject]) {
                groupedData[row.subject] = {
                    fast: [],
                    medium: [],
                    slow: []
                };
            }

            const classification = row.classification.toLowerCase().replace(' learner', '');
            groupedData[row.subject][classification].push({
                name: row.full_name,
                class: row.class,
                avg_marks: Math.round(row.avg_marks)
            });
        });

        res.json(groupedData);
    });
});

// Get all students
app.get('/api/students', (req, res) => {
    const sql = 'SELECT id, full_name, email, mobile, class FROM students';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching students:', err);
            return res.status(500).json({ error: 'Failed to fetch students' });
        }
        res.json(results);
    });
});

// Get teacher students (all registered students)
app.get('/api/teacher/students', (req, res) => {
    const sql = 'SELECT id, full_name, email, class FROM students';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching teacher students:', err);
            return res.status(500).json({ error: 'Failed to fetch students' });
        }
        res.json(results);
    });
});

// Get single student with marks
app.get('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT id, full_name, email, mobile, class FROM students WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Error fetching student:', err);
            return res.status(500).json({ error: 'Failed to fetch student' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        const student = results[0];
        // Fetch marks
        const marksSql = 'SELECT id, subject as name, marks FROM marks WHERE student_id = ?';
        db.query(marksSql, [id], (err, marksResults) => {
            if (err) {
                console.error('Error fetching marks:', err);
                return res.status(500).json({ error: 'Failed to fetch marks' });
            }
            student.subjects = marksResults;
            res.json(student);
        });
    });
});

// Delete a student
app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM students WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting student:', err);
            return res.status(500).json({ error: 'Failed to delete student' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    });
});

// Update marks for a student
app.put('/api/marks/:markId', (req, res) => {
    const { markId } = req.params;
    const { newSubject, marks } = req.body;
    const sql = 'UPDATE marks SET subject = ?, marks = ? WHERE id = ?';
    db.query(sql, [newSubject, marks, markId], (err, result) => {
        if (err) {
            console.error('Error updating marks:', err);
            return res.status(500).json({ error: 'Failed to update marks' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Marks not found' });
        }
        res.json({ message: 'Marks updated successfully' });
    });
});

// Delete marks for a student
app.delete('/api/marks/:markId', (req, res) => {
    const { markId } = req.params;
    const sql = 'DELETE FROM marks WHERE id = ?';
    db.query(sql, [markId], (err, result) => {
        if (err) {
            console.error('Error deleting marks:', err);
            return res.status(500).json({ error: 'Failed to delete marks' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Marks not found' });
        }
        res.json({ message: 'Marks deleted successfully' });
    });
});

// Get student data for dashboard
app.get('/api/student', (req, res) => {
    const { studentId } = req.query;

    if (!studentId) {
        return res.status(400).json({ error: 'Student ID is required' });
    }

    const sql = `
        SELECT
            s.id,
            s.full_name as name,
            s.class,
            AVG(m.marks) as avg_marks
        FROM students s
        LEFT JOIN marks m ON s.id = m.student_id
        WHERE s.id = ?
        GROUP BY s.id, s.full_name, s.class
    `;
    db.query(sql, [studentId], (err, results) => {
        if (err) {
            console.error('Error fetching student data:', err);
            return res.status(500).json({ error: 'Failed to fetch student data' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const student = results[0];
        const avgMarks = student.avg_marks || 0;

        // Determine learning category based on average marks
        let learningCategory, learningDescription;
        if (avgMarks >= 75) {
            learningCategory = 'Fast Learner';
            learningDescription = 'You grasp concepts quickly and excel in challenging material.';
        } else if (avgMarks >= 50) {
            learningCategory = 'Medium Learner';
            learningDescription = 'You learn at a steady pace and benefit from structured approaches with some flexibility.';
        } else {
            learningCategory = 'Slow Learner';
            learningDescription = 'You benefit from additional support and more time to process information.';
        }

        // Return student data in the format expected by frontend
        res.json({
            name: student.name,
            academicPeriod: `Class ${student.class} - Current Academic Year`,
            learningCategory: learningCategory,
            learningDescription: learningDescription
        });
    });
});

// Get performance data for chart (grouped by subject with average marks)
app.get('/api/marks/performance', (req, res) => {
    const sql = `
        SELECT
            subject,
            AVG(marks) as avg_marks,
            DATE(created_at) as created_at
        FROM marks
        GROUP BY subject, DATE(created_at)
        ORDER BY DATE(created_at) ASC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching performance data:', err);
            return res.status(500).json({ error: 'Failed to fetch performance data' });
        }
        res.json(results);
    });
});

// Generate questions from uploaded file
app.post('/api/generate-questions-from-file', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        console.log('Processing file:', req.file.originalname);

        const filePath = path.resolve(req.file.path);

        // Extract text from file using Python script
        const textResult = await runPythonScript('text_extractor.py', [filePath]);
        
        if (!textResult || !textResult.text) {
            throw new Error('Text extraction failed');
        }
        
        const extractedText = textResult.text;
        if (!extractedText || extractedText.trim().length < 50) {
            // Clean up uploaded file
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'Could not extract sufficient text from the file. Please try a different file.' });
        }

        // Generate questions using Python script
        const questionsResult = await runPythonScript('mcq_generator.py', [extractedText]);
        
        if (!questionsResult || !questionsResult.questions) {
            throw new Error('Invalid response from question generator');
        }

        const questions = questionsResult.questions;

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        res.json({ questions });

    } catch (error) {
        console.error('Error generating questions from file:', error);

        // Clean up uploaded file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({ 
            error: 'Failed to generate questions from file',
            details: error.message,
            type: 'file_processing_error'
        });
    }
});

// Generate questions from URL
app.post('/api/generate-questions-from-link', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'No URL provided' });
        }

        // Validate URL
        try {
            new URL(url);
        } catch (e) {
            return res.status(400).json({ error: 'Invalid URL format' });
        }

        // Extract text from URL using Python script
        const textResult = await runPythonScript('text_extractor.py', ['--url', url]);

        if (!textResult || !textResult.text) {
            throw new Error('Text extraction failed');
        }

        const extractedText = textResult.text;
        if (!extractedText || extractedText.trim().length < 50) {
            return res.status(400).json({ error: 'Could not extract sufficient text from the URL. Please try a different URL.' });
        }

        // Generate questions using Python script
        const questionsResult = await runPythonScript('mcq_generator.py', [extractedText]);

        if (!questionsResult || !questionsResult.questions) {
            throw new Error('Invalid response from question generator');
        }

        const questions = questionsResult.questions;
        res.json({ questions });

    } catch (error) {
        console.error('Error generating questions from link:', error);
        res.status(500).json({
            error: 'Failed to generate questions from URL',
            details: error.message,
            type: 'url_processing_error'
        });
    }
});

// Handle preflight OPTIONS request for upload
app.options('/api/materials/upload', (req, res) => {
    res.status(200).end();
});

// Upload materials endpoint
app.post('/api/materials/upload', upload.single('files'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const { teacherId, courseId, materialType } = req.body;

        if (!courseId) {
            return res.status(400).json({ error: 'Missing required field: courseId' });
        }

        // Create course-specific directory if it doesn't exist
        const courseDir = path.join('uploads', courseId.toString());
        if (!fs.existsSync(courseDir)) {
            fs.mkdirSync(courseDir, { recursive: true });
        }

        // Move file to course-specific directory
        const newFileName = req.file.filename;
        const newFilePath = path.join(courseDir, newFileName);
        fs.renameSync(req.file.path, newFilePath);

        // Insert material into database
        const sql = 'INSERT INTO materials (course_id, file_name, file_path, file_type) VALUES (?, ?, ?, ?)';
        const urlPath = '/' + newFilePath.replace(/\\/g, '/'); // Convert to URL path

        db.query(sql, [courseId, req.file.originalname, urlPath, req.file.mimetype], (err, result) => {
            if (err) {
                console.error('Error inserting material:', err);
                // Clean up uploaded file
                if (fs.existsSync(newFilePath)) {
                    fs.unlinkSync(newFilePath);
                }
                return res.status(500).json({ error: 'Failed to save material to database' });
            }

            // Return success response
            res.json({
                message: 'Material uploaded successfully',
                material: {
                    id: result.insertId,
                    file_name: req.file.originalname,
                    file_path: urlPath,
                    file_type: req.file.mimetype,
                    uploaded_at: new Date()
                }
            });
        });

    } catch (error) {
        console.error('Error uploading material:', error);
        // Clean up uploaded file if something went wrong
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            error: 'Failed to upload material',
            details: error.message
        });
    }
});

// Get materials for a course
app.get('/api/materials/:courseId', (req, res) => {
    const { courseId } = req.params;

    const sql = 'SELECT * FROM materials WHERE course_id = ? ORDER BY uploaded_at DESC';
    db.query(sql, [courseId], (err, results) => {
        if (err) {
            console.error('Error fetching materials:', err);
            return res.status(500).json({ error: 'Failed to fetch materials' });
        }
        res.json(results);
    });
});

// Get all materials for students
app.get('/api/materials', (req, res) => {
    const sql = `
        SELECT
            m.id,
            m.file_name,
            m.file_path,
            m.file_type,
            m.uploaded_at,
            c.course_name
        FROM materials m
        JOIN courses c ON m.course_id = c.id
        ORDER BY m.uploaded_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching materials:', err);
            return res.status(500).json({ error: 'Failed to fetch materials' });
        }
        res.json(results);
    });
});

// Delete material
app.delete('/api/materials/:materialId', (req, res) => {
    const { materialId } = req.params;

    // First get the file path
    db.query('SELECT file_path FROM materials WHERE id = ?', [materialId], (err, results) => {
        if (err) {
            console.error('Error fetching material:', err);
            return res.status(500).json({ error: 'Failed to delete material' });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Material not found' });
        }

        const filePath = results[0].file_path;

        // Delete from database
        db.query('DELETE FROM materials WHERE id = ?', [materialId], (err, result) => {
            if (err) {
                console.error('Error deleting material from database:', err);
                return res.status(500).json({ error: 'Failed to delete material' });
            }

            // Delete file from filesystem
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            res.json({ message: 'Material deleted successfully' });
        });
    });
});

// Create assignment
app.post('/api/assignments', (req, res) => {
    const { teacherId, title, description, speed } = req.body;

    if (!teacherId || !title || !description) {
        return res.status(400).json({ error: 'Missing required fields: teacherId, title, description' });
    }

    const sql = 'INSERT INTO assignments (teacher_id, title, description, speed) VALUES (?, ?, ?, ?)';
    db.query(sql, [teacherId, title, description, speed || 'all'], (err, result) => {
        if (err) {
            console.error('Error creating assignment:', err);
            return res.status(500).json({ error: 'Failed to create assignment' });
        }
        res.json({
            message: 'Assignment created successfully',
            assignment: {
                id: result.insertId,
                teacher_id: teacherId,
                title: title,
                description: description,
                speed: speed || 'all',
                created_at: new Date()
            }
        });
    });
});

// Get all assignments
app.get('/api/assignments', (req, res) => {
    const sql = `
        SELECT
            a.id,
            a.title,
            a.description,
            a.speed,
            a.created_at,
            t.full_name as teacher_name,
            t.subject_specialization as subject
        FROM assignments a
        JOIN teachers t ON a.teacher_id = t.id
        ORDER BY a.created_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching assignments:', err);
            return res.status(500).json({ error: 'Failed to fetch assignments' });
        }
        res.json(results);
    });
});

// Get assignments for a specific teacher
app.get('/api/assignments/teacher/:teacherId', (req, res) => {
    const { teacherId } = req.params;
    const sql = 'SELECT id, title, description, created_at FROM assignments WHERE teacher_id = ? ORDER BY created_at DESC';
    db.query(sql, [teacherId], (err, results) => {
        if (err) {
            console.error('Error fetching teacher assignments:', err);
            return res.status(500).json({ error: 'Failed to fetch assignments' });
        }
        res.json(results);
    });
});

// Update assignment
app.put('/api/assignments/:assignmentId', (req, res) => {
    const { assignmentId } = req.params;
    const { title, description, speed } = req.body;

    if (!title || !description) {
        return res.status(400).json({ error: 'Missing required fields: title, description' });
    }

    const sql = 'UPDATE assignments SET title = ?, description = ?, speed = ? WHERE id = ?';
    db.query(sql, [title, description, speed || 'all', assignmentId], (err, result) => {
        if (err) {
            console.error('Error updating assignment:', err);
            return res.status(500).json({ error: 'Failed to update assignment' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }
        res.json({ message: 'Assignment updated successfully' });
    });
});

// Delete assignment
app.delete('/api/assignments/:assignmentId', (req, res) => {
    const { assignmentId } = req.params;
    const sql = 'DELETE FROM assignments WHERE id = ?';
    db.query(sql, [assignmentId], (err, result) => {
        if (err) {
            console.error('Error deleting assignment:', err);
            return res.status(500).json({ error: 'Failed to delete assignment' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }
        res.json({ message: 'Assignment deleted successfully' });
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
