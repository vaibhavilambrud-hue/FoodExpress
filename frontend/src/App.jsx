
import { useState } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FoodCategories from "./components/FoodCategories";
import RestaurantList from "./components/RestaurantList";
import RestaurantDetails from "./components/RestaurantDetails";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import OrderTracking from "./components/OrderTracking";
import Auth from "./components/Auth";

import AdminDashboard from "./admin/AdminDashboard";

function App() {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cartItems, setCartItems] = useState({});
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [showTracking, setShowTracking] = useState(false);

  const [authMode, setAuthMode] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("foodexpressUser")) || null;
    } catch {
      return null;
    }
  });

  const handleAuthSuccess = (data) => {
    localStorage.setItem("foodexpressToken", data.token);
    localStorage.setItem("foodexpressUser", JSON.stringify(data.user));

    setUser(data.user);
    setAuthMode(null);

    alert(`Welcome to FoodExpress, ${data.user.name}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem("foodexpressToken");
    localStorage.removeItem("foodexpressUser");

    setUser(null);
    setAuthMode(null);
    setShowCart(false);
    setShowCheckout(false);
    setSelectedRestaurant(null);
    setOrderData(null);
    setShowTracking(false);

    alert("Logged out successfully!");
  };

  const handleAddToCart = (item) => {
    setCartItems((previous) => ({
      ...previous,
      [item.id]: previous[item.id]
        ? {
            ...previous[item.id],
            quantity: previous[item.id].quantity + 1,
          }
        : { ...item, quantity: 1 },
    }));
  };

  const handleIncrease = (id) => {
    setCartItems((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        quantity: previous[id].quantity + 1,
      },
    }));
  };

  const handleDecrease = (id) => {
    setCartItems((previous) => {
      const updated = { ...previous };

      if (!updated[id]) return previous;

      if (updated[id].quantity > 1) {
        updated[id] = {
          ...updated[id],
          quantity: updated[id].quantity - 1,
        };
      } else {
        delete updated[id];
      }

      return updated;
    });
  };

  const handleRemove = (id) => {
    setCartItems((previous) => {
      const updated = { ...previous };
      delete updated[id];
      return updated;
    });
  };

  const cartCount = Object.values(cartItems).reduce(
    (total, item) => total + item.quantity,
    0
  );

  const handlePlaceOrder = async (order) => {
    try {
      const token = localStorage.getItem("foodexpressToken");

      if (!token) {
        setAuthMode("login");
        setShowCheckout(false);
        alert("Please login before placing your order.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(order),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order placement failed");
      }

      setOrderData({
        ...data.order,
        orderDate: new Date(
          data.order.createdAt
        ).toLocaleString(),
      });

      setCartItems({});
      setShowCheckout(false);
      setShowCart(false);
      setSelectedRestaurant(null);

      alert("Order placed successfully!");
    } catch (error) {
      console.error("Order Error:", error);
      alert(error.message || "Unable to place order.");
    }
  };

  const handleOpenCart = () => {
    setOrderData(null);
    setShowCheckout(false);
    setShowCart(true);
    setSelectedRestaurant(null);
  };

  const handleCheckout = () => {
    if (!user) {
      setAuthMode("login");
      setShowCart(false);
      return;
    }

    if (cartCount > 0) {
      setShowCart(false);
      setShowCheckout(true);
    }
  };

  return (
    <div className="app">

      <Navbar
        user={user}
        onLogin={() => setAuthMode("login")}
        onRegister={() => setAuthMode("register")}
        onLogout={handleLogout}
      />

      {/* Customer Cart Button */}
      {user?.role !== "admin" &&
        !showCheckout &&
        !orderData &&
        !authMode && (
          <button
            className="global-cart-button"
            onClick={handleOpenCart}
          >
            🛒 Cart ({cartCount})
          </button>
        )}

      {/* Admin Dashboard */}
      {user?.role === "admin" && !authMode ? (
        <AdminDashboard />
      ) : authMode ? (
        <Auth
          mode={authMode}
          onSwitchMode={setAuthMode}
          onAuthSuccess={handleAuthSuccess}
        />
      ) : orderData && showTracking ? (
        <OrderTracking
          order={orderData}
          onBack={() => {
            setShowTracking(false);
            setOrderData(null);
          }}
        />
      ) : orderData ? (
        <main className="checkout-page">
          <div className="checkout-form-card">
            <h1>🎉 Order Placed Successfully!</h1>

            <p>
              Thank you, {orderData.customer.name}!
              Your order has been received.
            </p>

            <h2>Order ID: {orderData.orderId}</h2>
            <p>Total Amount: ₹{orderData.total}</p>
            <p>Payment Method: {orderData.paymentMethod}</p>
            <p>Order Date: {orderData.orderDate}</p>

            <button
              className="place-order-btn"
              onClick={() => setShowTracking(true)}
            >
              Track Your Order →
            </button>

            <button
              className="place-order-btn"
              onClick={() => {
                setOrderData(null);
                setShowTracking(false);
              }}
            >
              Continue Shopping
            </button>
          </div>
        </main>
      ) : showCheckout ? (
        <Checkout
          cartItems={cartItems}
          onBack={() => setShowCheckout(false)}
          onPlaceOrder={handlePlaceOrder}
        />
      ) : showCart ? (
        <Cart
          cartItems={cartItems}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
          onRemove={handleRemove}
          onBack={() => setShowCart(false)}
          onCheckout={handleCheckout}
        />
      ) : selectedRestaurant ? (
        <RestaurantDetails
          restaurant={selectedRestaurant}
          onBack={() => setSelectedRestaurant(null)}
          onAddToCart={handleAddToCart}
          cartItems={cartItems}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
        />
      ) : (
        <>
          <Hero />
          <FoodCategories />

          <RestaurantList
            onExplore={setSelectedRestaurant}
          />
        </>
      )}

      <footer id="about">
        © 2026 FoodExpress. All rights reserved.
      </footer>

    </div>
  );
}

export default App;
