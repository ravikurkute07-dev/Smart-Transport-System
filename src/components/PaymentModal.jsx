import { useState, useEffect } from "react";
import { FaCreditCard, FaPaypal, FaMoneyBillWave, FaCheckCircle } from "react-icons/fa";

function PaymentModal({ isOpen, onClose, amount, recipient, onPaymentComplete }) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvc: "",
    name: ""
  });

  useEffect(() => {
    if (isOpen) {
      setPaymentStatus("");
      setCardDetails({ number: "", expiry: "", cvc: "", name: "" });
    }
  }, [isOpen]);

  const handleCardPayment = async (e) => {
    e.preventDefault();
    setPaymentStatus("Processing payment...");

    // Simulate payment processing
    setTimeout(() => {
      setPaymentStatus("Payment successful!");
      setTimeout(() => {
        onPaymentComplete();
        onClose();
      }, 1500);
    }, 2000);
  };

  const handlePayPalPayment = () => {
    setPaymentStatus("Redirecting to PayPal...");
    // Simulate PayPal redirect
    setTimeout(() => {
      setPaymentStatus("Payment completed via PayPal!");
      setTimeout(() => {
        onPaymentComplete();
        onClose();
      }, 1500);
    }, 2000);
  };

  const handleCashPayment = () => {
    setPaymentStatus("Cash payment recorded!");
    setTimeout(() => {
      onPaymentComplete();
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content glass-panel">
          <div className="modal-header">
            <h5 className="modal-title text-gradient">
              <FaCreditCard className="me-2" />
              Payment - ${amount}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="mb-4">
              <h6 className="text-light">Paying to: <span className="text-info">{recipient}</span></h6>
              <div className="alert alert-info py-2">
                <strong>Total Amount: ${amount}</strong>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-light">Choose Payment Method</label>
              <div className="d-flex gap-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="card"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label text-light" htmlFor="card">
                    <FaCreditCard className="me-1" />
                    Credit/Debit Card
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="paypal"
                    value="paypal"
                    checked={paymentMethod === "paypal"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label text-light" htmlFor="paypal">
                    <FaPaypal className="me-1" />
                    PayPal
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="cash"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label text-light" htmlFor="cash">
                    <FaMoneyBillWave className="me-1" />
                    Cash
                  </label>
                </div>
              </div>
            </div>

            {paymentMethod === "card" && (
              <form onSubmit={handleCardPayment}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label text-light">Card Number</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="4242 4242 4242 4242"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label text-light">Expiry Date</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label text-light">CVC</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="123"
                      value={cardDetails.cvc}
                      onChange={(e) => setCardDetails({...cardDetails, cvc: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-light">Cardholder Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="John Doe"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-success w-100 mt-3" disabled={paymentStatus.includes("Processing")}>
                  <FaCreditCard className="me-2" />
                  Pay ${amount}
                </button>
              </form>
            )}

            {paymentMethod === "paypal" && (
              <div className="text-center">
                <button
                  className="btn btn-primary w-100"
                  onClick={handlePayPalPayment}
                  disabled={paymentStatus.includes("Redirecting")}
                >
                  <FaPaypal className="me-2" />
                  Pay with PayPal
                </button>
              </div>
            )}

            {paymentMethod === "cash" && (
              <div className="text-center">
                <button
                  className="btn btn-warning w-100"
                  onClick={handleCashPayment}
                  disabled={paymentStatus.includes("recorded")}
                >
                  <FaMoneyBillWave className="me-2" />
                  Record Cash Payment
                </button>
              </div>
            )}

            {paymentStatus && (
              <div className={`alert mt-3 ${paymentStatus.includes("successful") || paymentStatus.includes("completed") || paymentStatus.includes("recorded") ? "alert-success" : "alert-info"}`}>
                <FaCheckCircle className="me-2" />
                {paymentStatus}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;