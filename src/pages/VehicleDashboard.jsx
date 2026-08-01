import { useState, useEffect } from "react";
import axios from "axios";
import { FaCreditCard, FaCheckCircle } from "react-icons/fa";
import PaymentModal from "../components/PaymentModal";

function VehicleDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/transport?userId=${user._id}&role=Vehicle`);
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      let currentLocation = null;
      if (status === "In Transit") {
        // Try to get initial location
        const pos = await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(resolve, () => resolve(null));
        });
        if (pos) {
          currentLocation = `${pos.coords.latitude},${pos.coords.longitude}`;
        }
      }
      
      await axios.put(`http://localhost:5000/api/transport/${id}/status`, { status, currentLocation });
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  // Real-time location simulation/update for in-transit requests
  useEffect(() => {
    const inTransit = requests.filter(r => r.status === 'In Transit');
    let watchId = null;

    if (inTransit.length > 0) {
      watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const loc = `${latitude},${longitude}`;
          
          // Update all in-transit requests (usually just one)
          for (const req of inTransit) {
            try {
              await axios.put(`http://localhost:5000/api/transport/${req._id}/location`, { currentLocation: loc });
            } catch (err) {
              console.error("Failed to update location:", err);
            }
          }
        },
        (err) => console.error("Geolocation error:", err),
        { enableHighAccuracy: true }
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [requests]);

  const handlePaymentComplete = async () => {
    // Mark payment as received by driver
    try {
      await axios.put(`http://localhost:5000/api/transport/${paymentRequest._id}/driver-payment`, {
        driverPaid: true
      });
      fetchRequests();
    } catch (err) {
      console.error("Driver payment update failed:", err);
    }
  };

  const openPayment = (request) => {
    setPaymentRequest(request);
    setShowPayment(true);
  };

  return (
    <div className="glass-panel p-4 animate-fade-up">
      <h4 className="fw-bold text-info mb-4">Driver Manifest</h4>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Route</th>
              <th>Goods Details</th>
              <th>Payment</th>
              <th>Driver Payment</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req._id}>
                <td>
                  <a 
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(req.origin)}/${encodeURIComponent(req.destination)}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-decoration-none"
                  >
                    <div className="fw-bold text-light">{req.origin}</div>
                    <div className="text-secondary small">↓ to</div>
                    <div className="fw-bold text-light">{req.destination}</div>
                  </a>
                </td>
                <td>
                  <span className="text-info">{req.goodsType}</span>
                  <br/><small className="text-secondary">{req.weight} kg</small>
                </td>
                <td className="fw-bold text-success">${req.price}</td>
                <td>
                  {req.status === 'Completed' && req.price ? (
                    req.driverPaid ? (
                      <span className="text-success small fw-bold">
                        <FaCheckCircle className="me-1" />
                        Received
                      </span>
                    ) : (
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={() => openPayment(req)}
                      >
                        <FaCreditCard className="me-1" />
                        Collect
                      </button>
                    )
                  ) : (
                    <span className="text-secondary small">-</span>
                  )}
                </td>
                <td>
                  <span className={`badge ${req.status === 'Assigned' ? 'bg-primary' : req.status === 'In Transit' ? 'bg-warning text-dark' : 'bg-success'}`}>
                    {req.status}
                  </span>
                </td>
                <td>
                  {req.status === 'Assigned' && (
                    <button className="btn btn-sm btn-outline-warning fw-bold" onClick={() => updateStatus(req._id, 'In Transit')}>Start Trip</button>
                  )}
                  {req.status === 'In Transit' && (
                    <button className="btn btn-sm btn-outline-success fw-bold" onClick={() => updateStatus(req._id, 'Completed')}>Mark Completed</button>
                  )}
                  {req.status === 'Completed' && <span className="text-success small fw-bold">✓ Done</span>}
                </td>
              </tr>
            ))}
            {requests.length === 0 && <tr><td colSpan="6" className="text-center py-4 text-secondary">No assigned trips yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        amount={paymentRequest?.price}
        recipient={paymentRequest?.brokerId?.name || "Broker"}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
}

export default VehicleDashboard;
