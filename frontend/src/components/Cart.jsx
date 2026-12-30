
import "./Cart.css";

function Cart({
  cartItems,
  onIncrease,
  onDecrease,
  onRemove,
  onBack,
  onCheckout,
}) {
  const items = Object.values(cartItems);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = subtotal > 0 ? 40 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  if (items.length === 0) {
    return (
      <section className="cart-page">
        <div className="empty-cart">
          <span className="empty-cart-icon">🛒</span>
          <h2>Your Cart is Empty</h2>
          <p>Add delicious food to get started!</p>

          <button onClick={onBack}>
            Explore Restaurants →
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-header">
        <div>
          <span className="cart-label">YOUR ORDER</span>
          <h1>My <strong>Cart</strong></h1>
          <p>{items.length} different food items</p>
        </div>

        <button className="continue-btn" onClick={onBack}>
          ← Continue Shopping
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />

              <div className="cart-item-info">
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <strong>₹{item.price}</strong>

                <button
                  className="remove-btn"
                  onClick={() => onRemove(item.id)}
                >
                  Remove
                </button>
              </div>

              <div className="cart-quantity">
                <button onClick={() => onDecrease(item.id)}>
                  −
                </button>

                <span>{item.quantity}</span>

                <button onClick={() => onIncrease(item.id)}>
                  +
                </button>
              </div>

              <strong className="item-total">
                ₹{item.price * item.quantity}
              </strong>
            </div>
          ))}
        </div>

        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div>
            <span>Subtotal</span>
            <strong>₹{subtotal}</strong>
          </div>

          <div>
            <span>Delivery Fee</span>
            <strong>₹{deliveryFee}</strong>
          </div>

          <div>
            <span>Tax (5%)</span>
            <strong>₹{tax}</strong>
          </div>

          <hr />

          <div className="cart-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <button
            className="checkout-btn"
            onClick={onCheckout}
          >
            Proceed to Checkout →
          </button>

          <p className="cart-note">
            🔒 Secure checkout experience
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
