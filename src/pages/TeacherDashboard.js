import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "./App.css";

export default function TeacherDashboard({ teacher, onLogout }) {
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [marks, setMarks] = useState({ python: "", java: "" });
  const [newCourse, setNewCourse] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (activeTab === "students") {
      fetchStudents();
    } else if (activeTab === "courses") {
      fetchCourses();
    }
  }, [activeTab]);

  const fetchStudents = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/students");
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      setMessage("Error fetching students");
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/courses/${teacher.id}`);
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      setMessage("Error fetching courses");
    }
  };

  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    try {
      const response = await fetch(`http://localhost:3001/api/marks/${student.id}`);
      const data = await response.json();
      const marksData = {};
      data.forEach(mark => {
        marksData[mark.subject.toLowerCase()] = mark.marks;
      });
      setMarks({ python: marksData.python || "", java: marksData.java || "" });
    } catch (error) {
      setMessage("Error fetching marks");
    }
  };

  const handleMarksSubmit = async (e) => {
    e.preventDefault();
    try {
      const promises = [];
      if (marks.python) {
        promises.push(fetch("http://localhost:3001/api/marks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: selectedStudent.id, subject: "Python", marks: parseInt(marks.python) }),
        }));
      }
      if (marks.java) {
        promises.push(fetch("http://localhost:3001/api/marks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: selectedStudent.id, subject: "Java", marks: parseInt(marks.java) }),
        }));
      }
      await Promise.all(promises);
      setMessage("Marks updated successfully");
      setSelectedStudent(null);
      setMarks({ python: "", java: "" });
    } catch (error) {
      setMessage("Error updating marks");
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:3001/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherId: teacher.id, courseName: newCourse }),
      });
      if (response.ok) {
        setMessage("Course added successfully");
        setNewCourse("");
        fetchCourses();
      } else {
        setMessage("Error adding course");
      }
    } catch (error) {
      setMessage("Error adding course");
    }
  };

  const handleDeleteCourse = async (courseId) => {
    try {
      const response = await fetch(`http://localhost:3001/api/courses/${courseId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setMessage("Course deleted successfully");
        fetchCourses();
      } else {
        setMessage("Error deleting course");
      }
    } catch (error) {
      setMessage("Error deleting course");
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>Teacher Dashboard</h2>
        <div className="nav-links">
          <button onClick={() => setActiveTab("students")}>Student List</button>
          <button onClick={() => setActiveTab("courses")}>Upload Courses</button>
          <button onClick={onLogout}>Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        {message && <p style={{ color: message.includes("success") ? "green" : "red" }}>{message}</p>}

        {activeTab === "students" && (
          <motion.div
            className="students-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h3>Registered Students</h3>
            <ul className="students-list">
              {students.map(student => (
                <li key={student.id} onClick={() => handleStudentClick(student)}>
                  {student.full_name} - {student.email}
                </li>
              ))}
            </ul>

            {selectedStudent && (
              <motion.div
                className="marks-form"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h4>Add Marks for {selectedStudent.full_name}</h4>
                <form onSubmit={handleMarksSubmit}>
                  <div className="input-box">
                    <input
                      type="number"
                      placeholder="Python Marks"
                      value={marks.python}
                      onChange={(e) => setMarks({ ...marks, python: e.target.value })}
                      min="0"
                      max="100"
                    />
                  </div>
                  <div className="input-box">
                    <input
                      type="number"
                      placeholder="Java Marks"
                      value={marks.java}
                      onChange={(e) => setMarks({ ...marks, java: e.target.value })}
                      min="0"
                      max="100"
                    />
                  </div>
                  <button type="submit">Save Marks</button>
                  <button type="button" onClick={() => setSelectedStudent(null)}>Cancel</button>
                </form>
              </motion.div>
            )}
          </motion.div>
        )}

        {activeTab === "courses" && (
          <motion.div
            className="courses-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h3>Course Management</h3>

            <div className="course-list">
              <h4>List of Courses</h4>
              <ul>
                {courses.map(course => (
                  <li key={course.id}>
                    {course.course_name}
                    <button onClick={() => handleDeleteCourse(course.id)}>Delete</button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="add-course">
              <h4>Add New Course</h4>
              <form onSubmit={handleAddCourse}>
                <div className="input-box">
                  <input
                    type="text"
                    placeholder="Course Name"
                    value={newCourse}
                    onChange={(e) => setNewCourse(e.target.value)}
                    required
                  />
                </div>
                <button type="submit">Add Course</button>
              </form>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
