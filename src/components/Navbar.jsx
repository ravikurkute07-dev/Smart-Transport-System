import { Link, useNavigate } from "react-router-dom";
import { FaTruck, FaUser, FaSignInAlt, FaUserPlus, FaSignOutAlt } from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  const logoutHandler = () => {
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg glass-navbar">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <FaTruck className="me-2" />
          <span className="text-gradient fw-bold">Smart Transport</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {!userInfo ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link d-flex align-items-center" to="/login">
                    <FaSignInAlt className="me-1" />
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link d-flex align-items-center" to="/register">
                    <FaUserPlus className="me-1" />
                    Register
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item d-flex align-items-center">
                  <FaUser className="me-2" />
                  <span className="navbar-text me-3">
                    Welcome, <span className="fw-bold text-gradient">{userInfo.name}</span>
                  </span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-danger btn-sm d-flex align-items-center" onClick={logoutHandler}>
                    <FaSignOutAlt className="me-1" />
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
