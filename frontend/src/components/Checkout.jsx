
import { useState } from "react";
import "./Checkout.css";

function Checkout({ cartItems, onBack, onPlaceOrder }) {
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");

  const items = Object.values(cartItems);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = items.length > 0 ? 40 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onPlaceOrder({
      customer,
      paymentMethod,
      items,
      subtotal,
      deliveryFee,
      tax,
      total,
    });
  };

  return (
    <main className="checkout-page">
      <button className="checkout-back" onClick={onBack}>
        ← Back to Cart
      </button>

      <div className="checkout-heading">
        <span>FOODEXPRESS CHECKOUT</span>
        <h1>Complete Your Order</h1>
        <p>Just a few details before your delicious food arrives.</p>
      </div>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-form-card">
          <h2>Delivery Information</h2>

          <label>Full Name</label>
          <input
            name="name"
            value={customer.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Mobile Number</label>
          <input
            name="phone"
            type="tel"
            pattern="[0-9]{10}"
            maxLength="10"
            value={customer.phone}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            required
          />

          <label>Delivery Address</label>
          <textarea
            name="address"
            value={customer.address}
            onChange={handleChange}
            placeholder="House no, street, area..."
            required
          />

          <div className="checkout-input-row">
            <div>
              <label>City</label>
              <input
                name="city"
                value={customer.city}
                onChange={handleChange}
                placeholder="Your city"
                required
              />
            </div>

            <div>
              <label>PIN Code</label>
              <input
                name="pincode"
                type="text"
                pattern="[0-9]{6}"
                maxLength="6"
                value={customer.pincode}
                onChange={handleChange}
                placeholder="6-digit PIN"
                required
              />
            </div>
          </div>

          <h2 className="payment-title">Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="COD"
              checked={paymentMethod === "COD"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Cash on Delivery
          </label>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="UPI"
              checked={paymentMethod === "UPI"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            UPI Payment
          </label>

          <button
            type="submit"
            className="place-order-btn"
            disabled={items.length === 0}
          >
            Place Order · ₹{total}
          </button>
        </div>

        <aside className="checkout-summary">
          <h2>Order Summary</h2>

          {items.map((item) => (
            <div className="checkout-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>
              <strong>₹{item.price * item.quantity}</strong>
            </div>
          ))}

          <div className="checkout-total-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>

          <div className="checkout-total-row">
            <span>Delivery Fee</span>
            <span>₹{deliveryFee}</span>
          </div>

          <div className="checkout-total-row">
            <span>Tax (5%)</span>
            <span>₹{tax}</span>
          </div>

          <div className="checkout-grand-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>
        </aside>
      </form>
    </main>
  );
}

export default Checkout;
