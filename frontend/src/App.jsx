
import { useEffect, useState } from "react";
import axios from "axios";
import Auth from "./Auth";
import "./App.css";

const API = "https://studify-backend-iv5m.onrender.com/students";

axios.defaults.baseURL = "https://studify-backend-iv5m.onrender.com";


axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  config.headers = config.headers || {};

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  console.log("API:", config.url);
  console.log("Authorization:", config.headers.Authorization);

  return config;
});

// Main App: checks whether admin is logged in
function App() {
  const [admin, setAdmin] = useState(() => {
    try {
      const savedAdmin = localStorage.getItem("admin");
      const token = localStorage.getItem("token");

      return savedAdmin && token ? JSON.parse(savedAdmin) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    setAdmin(null);
  };

  return admin ? (
    <Dashboard admin={admin} onLogout={handleLogout} />
  ) : (
    <Auth onLogin={setAdmin} />
  );
}

// Dashboard component
function Dashboard({ admin, onLogout }) {
  const [students, setStudents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    course: "",
    city: ""
  });

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      console.log("Fetch error:", error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      age: "",
      course: "",
      city: ""
    });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...form,
      age: form.age ? Number(form.age) : null
    };

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, data);
      } else {
        await axios.post(API, data);
      }

      resetForm();
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong!");
    }
  };

  const handleEdit = (student) => {
    setEditId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      age: student.age ?? "",
      course: student.course ?? "",
      city: student.city ?? ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      fetchStudents();
    } catch (error) {
      alert("Delete failed!");
    }
  };

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.course} ${student.city}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const courses = new Set(
    students.map((student) => student.course).filter(Boolean)
  ).size;

  const cities = new Set(
    students.map((student) => student.city).filter(Boolean)
  ).size;

  const adminInitial = admin?.name?.charAt(0).toUpperCase() || "A";

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>Studify<span className="brand-dot">.</span></span>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-link active">▦ Dashboard</a>
          <a href="#students" className="nav-link">♙ Students</a>
          <a href="#add-student" className="nav-link">＋ Add Student</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{adminInitial}</div>
            <div>
              <strong>{admin?.name || "Admin"}</strong>
              <small>{admin?.email || "Administrator"}</small>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <p className="welcome-small">WELCOME BACK</p>
            <h2>Dashboard Overview</h2>
          </div>

          <div className="topbar-right">
            <span className="today-label">Student Management</span>
            <div className="top-avatar">{adminInitial}</div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <p>YOUR ACADEMIC SPACE</p>
            <h1>Manage students.<br />Build brighter futures.</h1>
            <span>
              Keep all your student information organized in one place.
            </span>
          </div>
          <div className="banner-art">✦</div>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">♙</div>
            <p>Total Students</p>
            <h2>{students.length}</h2>
            <small>Registered students</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">▤</div>
            <p>Courses</p>
            <h2>{courses}</h2>
            <small>Unique courses</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">⌖</div>
            <p>Cities</p>
            <h2>{cities}</h2>
            <small>Locations represented</small>
          </div>
        </section>

        {/* Add Student Form */}
        <section className="content-card" id="add-student">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">STUDENT INFORMATION</p>
              <h2>{editId ? "Update Student" : "Add New Student"}</h2>
            </div>

            {editId && (
              <button className="cancel-btn" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>

          <form className="student-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                name="name"
                placeholder="Enter student name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input
                name="age"
                type="number"
                placeholder="Enter age"
                value={form.age}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Course</label>
              <input
                name="course"
                placeholder="Enter course"
                value={form.course}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>City</label>
              <input
                name="city"
                placeholder="Enter city"
                value={form.city}
                onChange={handleChange}
              />
            </div>

            <div className="form-actions">
              <button className="primary-btn" type="submit">
                {editId ? "Update Student" : "+ Add Student"}
              </button>
            </div>
          </form>
        </section>

        {/* Student Directory */}
        <section className="content-card" id="students">
          <div className="section-heading student-heading">
            <div>
              <p className="section-subtitle">DATABASE RECORDS</p>
              <h2>Student Directory</h2>
            </div>

            <input
              className="search-input"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>EMAIL</th>
                  <th>AGE</th>
                  <th>COURSE</th>
                  <th>CITY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-name">
                          <div className="student-avatar">
                            {student.name?.charAt(0).toUpperCase()}
                          </div>
                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td>{student.email}</td>
                      <td>{student.age ?? "-"}</td>
                      <td>
                        <span className="course-tag">
                          {student.course || "-"}
                        </span>
                      </td>
                      <td>{student.city || "-"}</td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="table-footer">
            Showing {filteredStudents.length} of {students.length} students
          </p>
        </section>

        <footer className="footer">
          © 2026 Studify. Student Management System.
        </footer>

      </main>
    </div>
  );
}

export default App;
