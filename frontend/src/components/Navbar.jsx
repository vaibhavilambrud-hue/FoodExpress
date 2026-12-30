
import { useState } from "react";
import "./Navbar.css";

function Navbar({ user, onLogin, onRegister, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="food-navbar">
      <div className="nav-container">

        <a href="#home" className="food-logo" onClick={closeMenu}>
          Food<span>Express</span>
          <span className="logo-dot">.</span>
        </a>

        <nav className={`nav-menu ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>

          <a href="#restaurants" onClick={closeMenu}>
            Restaurants
          </a>

          <a href="#popular-foods" onClick={closeMenu}>
            Popular Foods
          </a>

          <a href="#about" onClick={closeMenu}>
            About Us
          </a>

          <div className="mobile-actions">
            {user ? (
              <>
                <span className="nav-user-name">
                  Hi, {user.name}
                </span>
                <button className="nav-login" onClick={() => {
                  onLogout();
                  closeMenu();
                }}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button className="nav-login" onClick={() => {
                  onLogin();
                  closeMenu();
                }}>
                  Login
                </button>

                <button className="nav-signup" onClick={() => {
                  onRegister();
                  closeMenu();
                }}>
                  Sign Up
                </button>
              </>
            )}
          </div>
        </nav>

        <div className="nav-right">
          <button className="search-icon" aria-label="Search">
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </button>

          {user ? (
            <>
              <span className="nav-user-name">
                Hi, {user.name}
              </span>
              <button className="nav-login" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button className="nav-login" onClick={onLogin}>
                Login
              </button>

              <button className="nav-signup" onClick={onRegister}>
                Sign Up
              </button>
            </>
          )}
        </div>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
