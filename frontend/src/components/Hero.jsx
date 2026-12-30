
import "./Hero.css";

function Hero() {
  return (
    <section className="hero-section" id="home">

      <div className="hero-content">

        <div className="hero-badge">
          <span>🔥</span>
          YOUR HUNGER, OUR PRIORITY
        </div>

        <h1>
          Delicious Food.
          <br />
          <span>Delivered Fast.</span>
        </h1>

        <p className="hero-description">
          Discover amazing food from your favourite
          restaurants. Fresh ingredients, delicious
          flavours and fast delivery at your doorstep.
        </p>

        <div className="hero-search">
          <span>📍</span>

          <input
            type="text"
            placeholder="Enter your delivery location..."
          />

          <button>Find Food</button>
        </div>

        <div className="hero-features">
          <div>
            <span>🚀</span>
            <p>Fast Delivery</p>
          </div>

          <div>
            <span>🥗</span>
            <p>Fresh Food</p>
          </div>

          <div>
            <span>⭐</span>
            <p>Top Quality</p>
          </div>
        </div>

        <div className="hero-stats">
          <div>
            <h3>500+</h3>
            <span>Food Items</span>
          </div>

          <div>
            <h3>100+</h3>
            <span>Restaurants</span>
          </div>

          <div>
            <h3>4.9★</h3>
            <span>Rating</span>
          </div>
        </div>

      </div>

      <div className="hero-visual">

        <div className="hero-image-wrapper">
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000"
            alt="Delicious burger"
          />
        </div>

        <div className="delivery-card">
          <span>🚴</span>
          <div>
            <strong>Fast Delivery</strong>
            <p>At your doorstep</p>
          </div>
        </div>

        <div className="rating-card">
          ⭐ 4.9 / 5.0
          <small>Customer Rating</small>
        </div>

      </div>

    </section>
  );
}

export default Hero;
