import React, { useState } from "react";
import { motion } from "framer-motion";
import "./App.css";

export default function TeacherReg({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    subject: "",
    experience: "",
    qualification: "",
  });
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (isLogin) {
      setLoginData({ ...loginData, [name]: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      // Login logic
      try {
        const response = await fetch("http://localhost:3001/api/teacher/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        });
        const data = await response.json();
        if (response.ok) {
          localStorage.setItem('teacher', JSON.stringify(data.user));
          window.location.href = 'teacher_dashboard.html';
        } else {
          setMessage(data.error || "Login failed");
        }
      } catch (error) {
        setMessage("An error occurred. Please try again.");
      }
    } else {
      // Registration logic
      try {
        const response = await fetch("http://localhost:3001/api/teacher/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });
        const data = await response.json();
        if (response.ok) {
          setMessage("Registration successful!");
          setFormData({
            fullName: "",
            email: "",
            password: "",
            subject: "",
            experience: "",
            qualification: "",
          });
        } else {
          setMessage(data.error || "Registration failed");
        }
      } catch (error) {
        setMessage("An error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="container">
      <motion.div
        className="card"
        initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <div>
          <button type="button" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Need to Register?" : "Already have an account?"}
          </button>
        </div>
        <h2>{isLogin ? "Teacher Login" : "Teacher Registration"}</h2>
        {message && <p style={{ color: message.includes("successful") || message.includes("Login successful") ? "green" : "red" }}>{message}</p>}
        <form onSubmit={handleSubmit}>
          <div className="input-box">
            <input
              type="email"
              name="email"
              value={isLogin ? loginData.email : formData.email}
              onChange={handleChange}
              required
            />
            <label>Email Address</label>
          </div>

          <div className="input-box">
            <input
              type="password"
              name="password"
              value={isLogin ? loginData.password : formData.password}
              onChange={handleChange}
              required
            />
            <label>Password</label>
          </div>

          {!isLogin && (
            <>
              <div className="input-box">
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
                <label>Full Name</label>
              </div>

              <div className="input-box">
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
                <label>Subject Specialization</label>
              </div>

              <div className="input-box">
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  min="0"
                  required
                />
                <label>Years of Experience</label>
              </div>

              <div className="input-box">
                <select
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Qualification</option>
                  <option value="B.Ed">B.Ed</option>
                  <option value="M.Ed">M.Ed</option>
                  <option value="PhD">Ph.D</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </>
          )}

          <motion.button
            type="submit"
            whileHover={{
              scale: 1.1,
              boxShadow: "0 0 20px #00ffb3",
              textShadow: "0 0 10px #00ffb3",
            }}
            whileTap={{ scale: 0.95 }}
          >
            {isLogin ? "Login" : "Register"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
