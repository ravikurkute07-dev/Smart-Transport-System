import { useState } from "react";
import axios from "axios";
import { FaEnvelope, FaLock, FaSignInAlt, FaTruck } from "react-icons/fa";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginUser = async () => {
    if (!email || !password) return alert("Fill all fields");
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", { email, password });
      localStorage.setItem("userInfo", JSON.stringify(res.data));
      alert("Login successful!");
      setEmail(""); setPassword("");
      window.location.href = "/";
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="container min-vh-100 d-flex justify-content-center align-items-center">
      <div className="glass-panel p-5 animate-fade-up" style={{ maxWidth: "400px", width: "100%" }}>
        <div className="text-center mb-4">
          <FaTruck className="display-4 text-info mb-2" />
          <h2 className="mt-2 text-gradient">Welcome Back</h2>
          <p className="text-secondary">Sign in to your account</p>
        </div>
        <div className="mb-3">
          <label className="form-label text-light d-flex align-items-center">
            <FaEnvelope className="me-2" />
            Email Address
          </label>
          <input className="form-control" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="form-label text-light d-flex align-items-center">
            <FaLock className="me-2" />
            Password
          </label>
          <input className="form-control" placeholder="Enter your password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary w-100 btn-lg d-flex align-items-center justify-content-center" onClick={loginUser}>
          <FaSignInAlt className="me-2" />
          Login
        </button>
        <div className="text-center mt-3">
          <small className="text-secondary">Don't have an account? <a href="/register" className="text-info text-decoration-none">Register here</a></small>
        </div>
      </div>
    </div>
  );
}

export default Login;
