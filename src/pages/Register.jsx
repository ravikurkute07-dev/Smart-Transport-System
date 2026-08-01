import { useState } from "react";
import axios from "axios";
import { FaUser, FaEnvelope, FaLock, FaUserPlus, FaTruck, FaHandshake, FaCar } from "react-icons/fa";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Farmer");

  const registerUser = async () => {
    if (!name || !email || !password) return alert("Fill all fields");
    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", { name, email, password, role });
      localStorage.setItem("userInfo", JSON.stringify(res.data));
      alert("Registered successfully!");
      setName(""); setEmail(""); setPassword("");
      window.location.href = "/";
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="container min-vh-100 d-flex justify-content-center align-items-center">
      <div className="glass-panel p-5 animate-fade-up" style={{ maxWidth: "450px", width: "100%" }}>
        <div className="text-center mb-4">
          <FaTruck className="display-4 text-info mb-2" />
          <h2 className="text-gradient">Create Account</h2>
          <p className="text-secondary">Join the Smart Transport network</p>
        </div>
        <div className="mb-3">
          <label className="form-label text-light d-flex align-items-center">
            <FaUser className="me-2" />
            Full Name
          </label>
          <input className="form-control" placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label text-light d-flex align-items-center">
            <FaEnvelope className="me-2" />
            Email Address
          </label>
          <input className="form-control" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label text-light d-flex align-items-center">
            <FaLock className="me-2" />
            Password
          </label>
          <input className="form-control" placeholder="Create a password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="form-label text-light d-flex align-items-center">
            <FaUserPlus className="me-2" />
            Select Your Role
          </label>
          <select className="form-select" value={role} onChange={e => setRole(e.target.value)}>
            <option value="Farmer">🌾 Farmer</option>
            <option value="Broker">🤝 Broker</option>
            <option value="Vehicle">🚚 Vehicle Driver</option>
          </select>
        </div>
        <button className="btn btn-primary w-100 btn-lg d-flex align-items-center justify-content-center" onClick={registerUser}>
          <FaUserPlus className="me-2" />
          Register
        </button>
        <div className="text-center mt-3">
          <small className="text-secondary">Already have an account? <a href="/login" className="text-info text-decoration-none">Login here</a></small>
        </div>
      </div>
    </div>
  );
}

export default Register;
