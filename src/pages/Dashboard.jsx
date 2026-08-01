import { useState } from "react";
import FarmerDashboard from "./FarmerDashboard";
import BrokerDashboard from "./BrokerDashboard";
import VehicleDashboard from "./VehicleDashboard";
import { FaUser, FaSignOutAlt, FaTruck, FaHandshake, FaCar, FaRoute, FaPlus, FaDollarSign, FaMap } from "react-icons/fa";

function Dashboard({ user }) {
  const [activeView, setActiveView] = useState("home");

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  const getRoleIcon = () => {
    switch(user.role) {
      case 'Farmer': return <FaTruck className="me-2" />;
      case 'Broker': return <FaHandshake className="me-2" />;
      case 'Vehicle': return <FaCar className="me-2" />;
      default: return <FaUser className="me-2" />;
    }
  };

  const renderContent = () => {
    // For now, we show the full dashboard for "home" 
    // and can add filtered views later if needed.
    // This state allows the user to see how switching works.
    if (activeView === "home") {
        return (
            <>
                {user.role === "Farmer" && <FarmerDashboard user={user} />}
                {user.role === "Broker" && <BrokerDashboard user={user} />}
                {user.role === "Vehicle" && <VehicleDashboard user={user} />}
            </>
        );
    }
    
    return (
        <div className="glass-panel p-5 text-center">
            <h3 className="text-info mb-3">Section: {activeView.charAt(0).toUpperCase() + activeView.slice(1)}</h3>
            <p className="text-secondary">This section is under development. You can view the main dashboard by clicking "Dashboard Home".</p>
            <button className="btn btn-primary mt-3" onClick={() => setActiveView("home")}>Back to Home</button>
        </div>
    );
  };

  return (
    <div className="container-fluid mt-4">
      <div className="row g-4">
        {/* Sidebar */}
        <div className="col-lg-3 col-md-4">
          <div className="glass-panel p-4 mb-4 animate-fade-up sidebar-services">
            <div className="text-center mb-4">
              <div className="profile-pic-container mb-3">
                <div className="role-icon-bg mx-auto">
                    {getRoleIcon()}
                </div>
              </div>
              <h5 className="text-light mb-1">{user.name}</h5>
              <span className="badge bg-primary px-3 py-2">{user.role}</span>
            </div>

            <hr className="text-secondary opacity-25" />

            <div className="services-list mt-4">
              <h6 className="text-secondary text-uppercase small fw-bold mb-3 ls-1">Main Services</h6>
              
              <div className="nav flex-column nav-pills gap-2">
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "home" ? "active" : ""}`}
                  onClick={() => setActiveView("home")}
                >
                  <FaTruck className="text-info" /> Dashboard Home
                </button>
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "logistics" ? "active" : ""}`}
                  onClick={() => setActiveView("logistics")}
                >
                  <FaRoute className="text-info" /> Active Logistics
                </button>
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "request" ? "active" : ""}`}
                  onClick={() => setActiveView("request")}
                >
                  <FaPlus className="text-info" /> Create Request
                </button>
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "payments" ? "active" : ""}`}
                  onClick={() => setActiveView("payments")}
                >
                  <FaDollarSign className="text-info" /> Payments
                </button>
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "tracking" ? "active" : ""}`}
                  onClick={() => setActiveView("tracking")}
                >
                  <FaMap className="text-info" /> Tracking
                </button>
              </div>

              <h6 className="text-secondary text-uppercase small fw-bold mt-5 mb-3 ls-1">Account</h6>
              <div className="nav flex-column nav-pills gap-2">
                <button 
                  className={`nav-link d-flex align-items-center gap-3 glass-nav-item ${activeView === "profile" ? "active" : ""}`}
                  onClick={() => setActiveView("profile")}
                >
                  <FaUser className="text-info" /> My Profile
                </button>
                <button className="btn btn-outline-danger mt-4 d-flex align-items-center justify-content-center gap-2" onClick={handleLogout}>
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-lg-9 col-md-8">
          <div className="glass-panel p-4 mb-4 animate-fade-up">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="mb-0 text-gradient font-weight-bold">
                  {user.role} Dashboard
                </h2>
                <p className="text-secondary small mb-0">Welcome back to your logistics control center.</p>
              </div>
              <div className="text-end d-none d-md-block">
                <small className="text-secondary">{user.email}</small>
                <div className="text-info small fw-bold">Online Status</div>
              </div>
            </div>
          </div>
          
          <div className="dashboard-content-area animate-fade-up">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
