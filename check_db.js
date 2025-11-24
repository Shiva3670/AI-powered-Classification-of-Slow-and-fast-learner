const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root'
});

db.connect((err) => {
    if (err) {
        console.error('Connection failed:', err);
        return;
    }
    console.log('Connected to MySQL');

    db.query('USE eduai_platform', (err) => {
        if (err) {
            console.error('Database switch failed:', err);
            return;
        }
        console.log('Switched to eduai_platform database');

        db.query('SELECT COUNT(*) as students FROM students', (err, results) => {
            if (err) {
                console.error('Students query failed:', err);
            } else {
                console.log('Students count:', results[0].students);
            }

            db.query('SELECT COUNT(*) as marks FROM marks', (err, results) => {
                if (err) {
                    console.error('Marks query failed:', err);
                } else {
                    console.log('Marks count:', results[0].marks);
                }

                // Also check some sample data
                db.query('SELECT id, full_name FROM students LIMIT 3', (err, results) => {
                    if (err) {
                        console.error('Sample students query failed:', err);
                    } else {
                        console.log('Sample students:', results);
                    }

                    db.query('SELECT student_id, subject, marks FROM marks LIMIT 5', (err, results) => {
                        if (err) {
                            console.error('Sample marks query failed:', err);
                        } else {
                            console.log('Sample marks:', results);
                        }

                        db.end();
                    });
                });
            });
        });
    });
});
