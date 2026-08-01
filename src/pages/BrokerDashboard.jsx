import { useState, useEffect } from "react";
import axios from "axios";
import { FaCreditCard, FaCheckCircle } from "react-icons/fa";
import PaymentModal from "../components/PaymentModal";

function BrokerDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [assignForm, setAssignForm] = useState({ reqId: null, vehicleId: "", price: "" });
  const [showPayment, setShowPayment] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reqRes, vehRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/transport?userId=${user._id}&role=Broker`),
        axios.get("http://localhost:5000/api/transport/vehicles")
      ]);
      setRequests(reqRes.data);
      setVehicles(vehRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignForm.vehicleId || !assignForm.price) return alert("Select vehicle and price");
    try {
      await axios.put(`http://localhost:5000/api/transport/${assignForm.reqId}/assign`, {
        vehicleId: assignForm.vehicleId,
        price: assignForm.price,
        brokerId: user._id
      });
      fetchData();
      setAssignForm({ reqId: null, vehicleId: "", price: "" });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentComplete = async () => {
    // Mark payment as received
    try {
      await axios.put(`http://localhost:5000/api/transport/${paymentRequest._id}/payment`, {
        paid: true
      });
      fetchData();
    } catch (err) {
      console.error("Payment update failed:", err);
    }
  };

  const openPayment = (request) => {
    setPaymentRequest(request);
    setShowPayment(true);
  };

  return (
    <div className="glass-panel p-4 animate-fade-up">
      <h4 className="fw-bold text-success mb-4">Broker Dashboard</h4>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Farmer</th>
              <th>Goods</th>
              <th>Route</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req._id}>
                <td>
                  <span className="text-light fw-semibold">{req.farmerId?.name}</span>
                  <br/><small className="text-secondary">{req.farmerId?.email}</small>
                </td>
                <td><span className="fw-semibold text-info">{req.goodsType}</span><br/><small className="text-secondary">{req.weight} kg</small></td>
                <td><span className="text-secondary">{req.origin}</span> <span className="text-info">→</span> <span className="text-secondary">{req.destination}</span></td>
                <td>
                  <span className={`badge ${req.status === 'Pending' ? 'bg-warning text-dark' : 'bg-primary'}`}>
                    {req.status}
                  </span>
                  {req.vehicleId && <div className="mt-1 small text-info">Vehicle: {req.vehicleId.name}</div>}
                </td>
                <td>
                  {req.status === 'Completed' && req.price ? (
                    req.paid ? (
                      <span className="text-success small fw-bold">
                        <FaCheckCircle className="me-1" />
                        Received
                      </span>
                    ) : (
                      <span className="text-warning small fw-bold">
                        <FaCreditCard className="me-1" />
                        Pending
                      </span>
                    )
                  ) : (
                    <span className="text-secondary small">-</span>
                  )}
                </td>
                <td>
                  {req.status === 'Pending' ? (
                    assignForm.reqId === req._id ? (
                      <div className="d-flex gap-2">
                        <select className="form-select form-select-sm" value={assignForm.vehicleId} onChange={e => setAssignForm({...assignForm, vehicleId: e.target.value})}>
                          <option value="">Select Veh.</option>
                          {vehicles.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                        </select>
                        <input type="number" className="form-control form-control-sm" placeholder="$" value={assignForm.price} onChange={e => setAssignForm({...assignForm, price: e.target.value})} style={{width: '70px'}}/>
                        <button className="btn btn-sm btn-success fw-bold" onClick={handleAssign}>✓</button>
                        <button className="btn btn-sm btn-outline-light fw-bold" onClick={() => setAssignForm({reqId:null, vehicleId:"", price:""})}>X</button>
                      </div>
                    ) : (
                      <button className="btn btn-sm btn-outline-success px-3 fw-bold" onClick={() => setAssignForm({reqId: req._id, vehicleId: "", price: ""})}>Assign Vehicle</button>
                    )
                  ) : (
                    <span className="text-success fw-bold">${req.price}</span>
                  )}
                </td>
              </tr>
            ))}
            {requests.length === 0 && <tr><td colSpan="6" className="text-center py-4 text-secondary">No pending requests.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        amount={paymentRequest?.price}
        recipient={paymentRequest?.farmerId?.name || "Farmer"}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
}

export default BrokerDashboard;
