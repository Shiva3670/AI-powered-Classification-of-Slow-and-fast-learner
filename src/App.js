import React, { useState } from "react";
import TeacherDashboard from "./pages/TeacherDashboard";
import "./pages/style.css";

function App() {
  const [showTeacherLogin, setShowTeacherLogin] = useState(false);
  const [loggedInTeacher, setLoggedInTeacher] = useState(null);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleTeacherLoginClick = () => {
    setShowTeacherLogin(true);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:3001/api/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await response.json();
      if (response.ok) {
        setLoggedInTeacher(data.user);
        setShowTeacherLogin(false);
        setMessage("");
      } else {
        setMessage(data.error || "Login failed");
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
    }
  };

  const handleLogout = () => {
    setLoggedInTeacher(null);
    setShowTeacherLogin(false);
    setLoginData({ email: "", password: "" });
    setMessage("");
  };

  if (loggedInTeacher) {
    return (
      <div className="container">
        <h1>EduAI Platform - Teacher Dashboard</h1>
        <TeacherDashboard teacher={loggedInTeacher} onLogout={handleLogout} />
      </div>
    );
  }

  return (
    <div className="container">
      <h1>EduAI Platform</h1>
      {showTeacherLogin ? (
        <div className="login-form">
          <h2>Teacher Login</h2>
          {message && <p style={{ color: message.includes("successful") ? "green" : "red" }}>{message}</p>}
          <form onSubmit={handleLoginSubmit}>
            <div className="input-box">
              <input
                type="email"
                name="email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                required
              />
              <label>Email Address</label>
            </div>
            <div className="input-box">
              <input
                type="password"
                name="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
              />
              <label>Password</label>
            </div>
            <button type="submit">Login</button>
            <button type="button" onClick={() => setShowTeacherLogin(false)}>Back</button>
          </form>
        </div>
      ) : (
        <div className="button-container">
          <button onClick={handleTeacherLoginClick}>Teacher Login</button>
          <button>Student Login</button>
        </div>
      )}
    </div>
  );
}

export default App;

