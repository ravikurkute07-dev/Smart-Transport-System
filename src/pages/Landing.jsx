import { Link } from "react-router-dom";
import logo from '../assets/transport.jpeg';

function Landing() {
  return (
    <div
      className="landing-page min-vh-100 text-white py-5"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${logo})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <div className="container py-5 landing-content">
        <div className="text-center mb-5 animate-fade-up landing-hero glass-panel p-5">
          <h1 className="display-2 fw-bolder mb-4">Smart <span className="text-gradient">Transport</span> Logistics</h1>
          <p className="lead mb-5 text-secondary fs-4">Reliable. efficient. transparent logistics for the modern world.</p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/register" className="btn btn-primary btn-lg pulse-animation">Get Started Now</Link>
            <Link to="/login" className="btn btn-outline-light btn-lg px-4" style={{ borderRadius: "8px" }}>Login</Link>
          </div>
        </div>

        <div className="row g-4 mt-4">
          <div className="col-md-4 animate-fade-up delay-1">
            <div className="glass-panel p-4 h-100 text-center float-animation">
              <div className="mb-3"><span className="display-5">🌾</span></div>
              <h3 className="mb-3 text-gradient">For Farmers</h3>
              <p className="text-secondary">
                Easily draft transport requests for your goods. Define your origin, destination, and payload weight. Track progress straight to delivery.
              </p>
            </div>
          </div>

          <div className="col-md-4 animate-fade-up delay-2">
            <div className="glass-panel p-4 h-100 text-center float-animation">
              <div className="mb-3"><span className="display-5">🤝</span></div>
              <h3 className="mb-3 text-gradient">For Brokers</h3>
              <p className="text-secondary">
                See all open requests, negotiate prices, and assign jobs instantly to your vehicle network.
              </p>
            </div>
          </div>

          <div className="col-md-4 animate-fade-up delay-2">
            <div className="glass-panel p-4 h-100 text-center float-animation">
              <div className="mb-3"><span className="display-5">🚚</span></div>
              <h3 className="mb-3 text-gradient">For Drivers</h3>
              <p className="text-secondary">
                Receive assignments and update statuses from "In Transit" to "Completed" directly in-app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Landing;
