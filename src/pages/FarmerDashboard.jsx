import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FaPlus, FaMapMarkerAlt, FaWeightHanging, FaTruck, FaRoute, FaCheckCircle, FaClock, FaDollarSign, FaMap, FaCreditCard } from "react-icons/fa";
import PaymentModal from "../components/PaymentModal";

function FarmerDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ goodsType: "", weight: "", origin: "", destination: "" });
  const [locationStatus, setLocationStatus] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [mapMode, setMapMode] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState(null);
  
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markerRef = useRef(null);
  
  const trackingMapContainerRef = useRef(null);
  const trackingLeafletMapRef = useRef(null);
  const trackingMarkerRef = useRef(null);
  const [showTrackingMap, setShowTrackingMap] = useState(false);
  const [trackingRequest, setTrackingRequest] = useState(null);
  const trackingIntervalRef = useRef(null);

  useEffect(() => {
    fetchRequests();
    loadLeaflet();
    return () => {
      if (trackingIntervalRef.current) clearInterval(trackingIntervalRef.current);
    };
  }, []);

  const loadLeaflet = () => {
    if (window.L) return;
    
    // Load CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    // Load JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => console.log("Leaflet Loaded");
    document.body.appendChild(script);
  };

  const initSelectionMap = () => {
    if (!window.L || !mapRef.current) return;
    
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
    }

    const map = window.L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    leafletMapRef.current = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      const coordText = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      
      if (markerRef.current) {
        markerRef.current.setLatLng(e.latlng);
      } else {
        markerRef.current = window.L.marker(e.latlng).addTo(map);
      }

      setForm(prev => ({ ...prev, [mapMode]: coordText }));
      setLocationStatus(`Selected ${mapMode}: ${coordText}`);
    });
  };

  const openMap = (mode) => {
    setMapMode(mode);
    setShowMap(true);
    setTimeout(() => initSelectionMap(), 200);
  };

  const closeMap = () => {
    setShowMap(false);
    setMapMode("");
    if (markerRef.current) markerRef.current = null;
  };

  const openTracking = (request) => {
    setTrackingRequest(request);
    setShowTrackingMap(true);
    setTimeout(() => initTrackingMap(request), 200);

    trackingIntervalRef.current = setInterval(async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/transport/${request._id}`);
        if (res.data.currentLocation) {
          updateTrackingMarker(res.data.currentLocation);
        }
      } catch (err) {
        console.error("Tracking update failed:", err);
      }
    }, 5000);
  };

  const closeTracking = () => {
    setShowTrackingMap(false);
    setTrackingRequest(null);
    if (trackingIntervalRef.current) clearInterval(trackingIntervalRef.current);
    if (trackingLeafletMapRef.current) {
      trackingLeafletMapRef.current.remove();
      trackingLeafletMapRef.current = null;
    }
  };

  const initTrackingMap = (request) => {
    if (!window.L || !trackingMapContainerRef.current) return;

    let center = [20.5937, 78.9629];
    if (request.currentLocation) {
      center = request.currentLocation.split(",").map(Number);
    }

    const map = window.L.map(trackingMapContainerRef.current).setView(center, 13);
    trackingLeafletMapRef.current = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    trackingMarkerRef.current = window.L.marker(center).addTo(map)
      .bindPopup("Vehicle Location").openPopup();
  };

  const updateTrackingMarker = (locStr) => {
    if (!trackingMarkerRef.current || !trackingLeafletMapRef.current) return;
    const pos = locStr.split(",").map(Number);
    trackingMarkerRef.current.setLatLng(pos);
    trackingLeafletMapRef.current.panTo(pos);
  };

  const handlePaymentComplete = async () => {
    try {
      await axios.put(`http://localhost:5000/api/transport/${paymentRequest._id}/payment`, {
        paid: true
      });
      fetchRequests();
    } catch (err) {
      console.error("Payment update failed:", err);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/transport?userId=${user._id}&role=Farmer`);
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/transport", { ...form, farmerId: user._id });
      fetchRequests();
      setForm({ goodsType: "", weight: "", origin: "", destination: "" });
      setLocationStatus("");
    } catch (err) {
      console.error(err);
    }
  };

  const fillCurrentLocation = (field) => {
    if (!navigator.geolocation) {
      setLocationStatus("Geolocation is not supported in this browser.");
      return;
    }

    setLocationStatus("Getting your current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coordText = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        setForm((prev) => ({ ...prev, [field]: coordText }));
        setLocationStatus(`Filled ${field} to ${coordText}`);
      },
      (err) => {
        setLocationStatus(`Location error: ${err.message || "Unable to fetch location"}`);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  return (
    <div className="row g-4 animate-fade-up">
      <div className="col-md-4">
        <div className="glass-panel p-4 h-100">
          <h4 className="mb-4 text-info fw-bold d-flex align-items-center">
            <FaPlus className="me-2" />
            New Transport Request
          </h4>
          {locationStatus && <div className="alert alert-info py-2 mb-3">{locationStatus}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-light d-flex align-items-center">
                <FaTruck className="me-2" />
                Goods Type
              </label>
              <input className="form-control mb-3" placeholder="e.g. Wheat, Rice, Corn" value={form.goodsType} onChange={e => setForm({...form, goodsType: e.target.value})} required />
            </div>
            <div className="mb-3">
              <label className="form-label text-light d-flex align-items-center">
                <FaWeightHanging className="me-2" />
                Weight (kg)
              </label>
              <input className="form-control mb-3" placeholder="Enter weight in kg" type="number" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} required />
            </div>
            <div className="mb-3">
              <label className="form-label text-light d-flex align-items-center">
                <FaMapMarkerAlt className="me-2" />
                Origin
              </label>
              <div className="d-flex gap-2 mb-2">
                <input className="form-control" placeholder="Origin location (lat, lng)" value={form.origin} onChange={e => setForm({...form, origin: e.target.value})} required />
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-light btn-sm" onClick={() => fillCurrentLocation("origin")}>
                  <FaMapMarkerAlt className="me-1" />
                  Use My Location
                </button>
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => openMap("origin")}>
                  <FaMap className="me-1" />
                  Select on Map
                </button>
              </div>
            </div>
            <div className="mb-4">
              <label className="form-label text-light d-flex align-items-center">
                <FaRoute className="me-2" />
                Destination
              </label>
              <div className="d-flex gap-2 mb-2">
                <input className="form-control" placeholder="Destination location (lat, lng)" value={form.destination} onChange={e => setForm({...form, destination: e.target.value})} required />
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-light btn-sm" onClick={() => fillCurrentLocation("destination")}>
                  <FaMapMarkerAlt className="me-1" />
                  Use My Location
                </button>
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => openMap("destination")}>
                  <FaMap className="me-1" />
                  Select on Map
                </button>
              </div>
            </div>
            <button className="btn btn-primary w-100 btn-lg fw-bold d-flex align-items-center justify-content-center">
              <FaPlus className="me-2" />
              Submit Request
            </button>
          </form>
        </div>
      </div>
      <div className="col-md-8">
        <div className="glass-panel p-4 h-100">
          <h4 className="text-info fw-bold mb-4 d-flex align-items-center">
            <FaTruck className="me-2" />
            My Transport Requests
          </h4>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th><FaTruck className="me-1" /> Goods</th>
                  <th><FaWeightHanging className="me-1" /> Weight</th>
                  <th><FaRoute className="me-1" /> Route</th>
                  <th><FaClock className="me-1" /> Status</th>
                  <th><FaDollarSign className="me-1" /> Price</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req._id}>
                    <td><span className="fw-semibold text-light">{req.goodsType}</span></td>
                    <td className="text-secondary">{req.weight} kg</td>
                    <td><span className="text-secondary">{req.origin}</span> <span className="text-info">→</span> <span className="text-secondary">{req.destination}</span></td>
                    <td>
                      <span className={`badge ${req.status === 'Pending' ? 'bg-warning text-dark' : req.status === 'In Transit' ? 'bg-info text-dark' : req.status === 'Completed' ? 'bg-success' : 'bg-primary'}`}>
                        {req.status === 'Pending' && <FaClock className="me-1" />}
                        {req.status === 'In Transit' && <FaTruck className="me-1" />}
                        {req.status === 'Completed' && <FaCheckCircle className="me-1" />}
                        {req.status}
                      </span>
                      {req.status === 'In Transit' && (
                        <button 
                          className="btn btn-sm btn-link text-info p-0 ms-2 text-decoration-none"
                          onClick={() => openTracking(req)}
                        >
                          <FaMapMarkerAlt className="me-1" />
                          Track
                        </button>
                      )}
                    </td>
                    <td className="fw-bold text-success">{req.price ? `$${req.price}` : 'TBD'}</td>
                    <td>
                      {req.status === 'Completed' && req.price && !req.paid ? (
                        <button
                          className="btn btn-sm btn-outline-success"
                          onClick={() => openPayment(req)}
                        >
                          <FaCreditCard className="me-1" />
                          Pay Now
                        </button>
                      ) : req.paid ? (
                        <span className="text-success small fw-bold">
                          <FaCheckCircle className="me-1" />
                          Paid
                        </span>
                      ) : (
                        <span className="text-secondary small">-</span>
                      )}
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && <tr><td colSpan="6" className="text-center py-4 text-secondary">No requests found. Create one!</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Map Modal */}
      {showMap && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content glass-panel">
              <div className="modal-header">
                <h5 className="modal-title text-gradient">
                  <FaMap className="me-2" />
                  Select {mapMode === 'origin' ? 'Origin' : 'Destination'} Location
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeMap}></button>
              </div>
              <div className="modal-body">
                <div ref={mapRef} style={{ height: '400px', width: '100%' }}></div>
                <small className="text-secondary mt-2 d-block">
                  Click on the map to select your {mapMode} location. The coordinates will be automatically filled in the form.
                </small>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeMap}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Tracking Modal */}
      {showTrackingMap && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content glass-panel">
              <div className="modal-header">
                <h5 className="modal-title text-gradient">
                  <FaTruck className="me-2" />
                  Real-time Vehicle Tracking
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeTracking}></button>
              </div>
              <div className="modal-body p-0">
                <div ref={trackingMapContainerRef} style={{ height: '500px', width: '100%' }}></div>
                <div className="p-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-light mb-1">Status: <span className="text-info">In Transit</span></h6>
                      <small className="text-secondary">Tracking ID: {trackingRequest?._id}</small>
                    </div>
                    <div className="text-end">
                      <div className="text-success small fw-bold">● Live Updates</div>
                      <small className="text-secondary">Refreshing every 5s</small>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeTracking}>Close Tracking</button>
              </div>
            </div>
          </div>
        </div>
      )}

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

export default FarmerDashboard;
