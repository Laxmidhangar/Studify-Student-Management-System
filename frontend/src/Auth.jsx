
import { useState } from "react";
import axios from "axios";
import "./Auth.css";

const API = "https://studify-backend-1v5m.onrender.com/students";

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? "/login" : "/register";

      const response = await axios.post(
        `${API}${endpoint}`,
        form
      );

      if (isLogin) {
        const token = response.data.token;
        const admin = response.data.admin;

        if (!token || !admin) {
          console.log("Backend response:", response.data);
          alert("Token missing in backend response!");
          return;
        }

        // Save login information
        localStorage.setItem("token", token);
        localStorage.setItem("admin", JSON.stringify(admin));

        // Verify token was saved
        const savedToken = localStorage.getItem("token");

        if (!savedToken) {
          alert("Token could not be saved!");
          return;
        }

        onLogin(admin);

      } else {
        alert("Registration successful! Please login.");

        setIsLogin(true);

        setForm({
          name: "",
          email: form.email,
          password: ""
        });
      }

    } catch (error) {
      console.log("Authentication error:", error.response?.data || error);

      alert(
        error.response?.data?.message ||
        "Something went wrong!"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-left">

        <div className="auth-brand">
          <span className="auth-logo">S</span>
          <span>Studify.</span>
        </div>

        <div className="auth-message">
          <span className="auth-tag">YOUR ACADEMIC SPACE</span>

          <h1>
            Organize learning.<br />
            Inspire success.
          </h1>

          <p>
            Manage student information, courses and academic
            records from one beautiful workspace.
          </p>

          <div className="auth-decoration">✦</div>
        </div>

        <small className="auth-copy">
          © 2026 Studify. All rights reserved.
        </small>

      </div>

      <div className="auth-right">

        <div className="auth-card">

          <div className="auth-mobile-brand">
            <span className="auth-logo">S</span>
            Studify.
          </div>

          <span className="auth-tag">
            {isLogin ? "WELCOME BACK" : "GET STARTED"}
          </span>

          <h2>
            {isLogin
              ? "Sign in to Studify"
              : "Create your account"}
          </h2>

          <p className="auth-description">
            {isLogin
              ? "Enter your details to access your dashboard."
              : "Create an admin account to get started."}
          </p>

          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <div className="auth-field">
                <label>Full Name</label>

                <input
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label>Email Address</label>

              <input
                name="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label>Password</label>

              <input
                name="password"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In →"
                  : "Create Account →"}
            </button>

          </form>

          <div className="auth-switch">

            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);

                setForm({
                  name: "",
                  email: "",
                  password: ""
                });
              }}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Auth;
