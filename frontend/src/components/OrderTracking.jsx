
import { useEffect, useState } from "react";
import "./OrderTracking.css";

function OrderTracking({ order, onBack }) {
  const [currentOrder, setCurrentOrder] = useState(order);
  const [loading, setLoading] = useState(false);

  // Fetch latest order status from backend
  useEffect(() => {
    if (!order?.orderId) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);

        // Get JWT token from localStorage
        const token = localStorage.getItem("foodexpressToken");

        if (!token) {
          throw new Error("Please login to track your order.");
        }

        // Send token to protected backend API
        const response = await fetch(
          `http://localhost:5000/api/orders/${order.orderId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch order");
        }

        setCurrentOrder(data.order);

      } catch (error) {
        console.error("Tracking Error:", error);
      } finally {
        setLoading(false);
      }
    };

    // Fetch order immediately
    fetchOrder();

    // Automatically refresh status every 10 seconds
    const interval = setInterval(fetchOrder, 10000);

    return () => clearInterval(interval);

  }, [order?.orderId]);

  const orderSteps = [
    {
      title: "Order Placed",
      description: "Your order has been received.",
      icon: "🛒",
    },
    {
      title: "Order Confirmed",
      description: "Restaurant has confirmed your order.",
      icon: "✓",
    },
    {
      title: "Preparing Food",
      description: "Your delicious food is being prepared.",
      icon: "👨‍🍳",
    },
    {
      title: "Out for Delivery",
      description: "Your order is on its way.",
      icon: "🛵",
    },
    {
      title: "Delivered",
      description: "Enjoy your delicious meal!",
      icon: "🏠",
    },
  ];

  const currentStatus = currentOrder?.status || "Order Placed";

  const currentStep = orderSteps.findIndex(
    (step) => step.title === currentStatus
  );

  return (
    <main className="tracking-page">

      <button className="tracking-back-btn" onClick={onBack}>
        ← Back
      </button>

      <div className="tracking-heading">
        <span>FOODEXPRESS TRACKING</span>

        <h1>
          Track Your <strong>Order</strong>
        </h1>

        <p>Stay updated on your delicious food delivery.</p>
      </div>

      <div className="tracking-card">

        {loading && (
          <p className="tracking-loading">
            Refreshing order status...
          </p>
        )}

        <div className="tracking-order-info">

          <div>
            <span>ORDER ID</span>
            <h3>{currentOrder?.orderId || "FE-DEMO"}</h3>
          </div>

          <div>
            <span>ORDER STATUS</span>
            <h3>{currentStatus}</h3>
          </div>

          <div>
            <span>TOTAL AMOUNT</span>
            <h3>₹{currentOrder?.total || 0}</h3>
          </div>

        </div>

        <div className="tracking-progress">

          {orderSteps.map((step, index) => {
            const completed = index <= currentStep;
            const active = index === currentStep;

            return (
              <div
                className={`tracking-step ${
                  completed ? "completed" : ""
                } ${active ? "active" : ""}`}
                key={step.title}
              >

                <div className="tracking-step-icon">
                  {completed ? step.icon : index + 1}
                </div>

                <div className="tracking-step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>

              </div>
            );
          })}

        </div>

        <div className="tracking-delivery-info">
          <h3>Delivery Address</h3>

          <p>
            {currentOrder?.customer?.address ||
              "Address not available"}
          </p>

          <p>
            {currentOrder?.customer?.city || ""}
            {currentOrder?.customer?.pincode
              ? ` - ${currentOrder.customer.pincode}`
              : ""}
          </p>
        </div>

        <button
          className="tracking-home-btn"
          onClick={onBack}
        >
          Continue Shopping
        </button>

      </div>
    </main>
  );
}

export default OrderTracking;
