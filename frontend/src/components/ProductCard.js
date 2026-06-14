import React, { useState } from "react";
import axios from "axios";
import "./ProductCard.css";

export default function ProductCard({ product, user }) {
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async () => {
    // --- CHANGE HERE ---
    // Removed role check, now only checks if a user is logged in at all.
    if (!user) {
      setMessage("Please log in to add items.");
      return;
    }
    // --- END CHANGE ---
    
    try {
      const res = await axios.post("http://localhost:5000/api/cart/add", {
        user_id: user.id,
        product_id: product.id,
        qty: quantity
      });
      if (res.data.ok) {
        setMessage("Added to cart ✅");
      }
    } catch (err) {
      setMessage("Error adding to cart");
    }
  };

  return (
    <div
      className={`card ${expanded ? "expanded" : ""}`}
      onClick={() => setExpanded(!expanded)}
    >
      <img
      src={product.image || `https://via.placeholder.com/200?text=${product.name}`}
      alt={product.name}
    />

      <h3>{product.name}</h3>
      <p>₹{product.price}</p>

      {expanded && (
        <div className="details">
          <p className="desc">{product.description}</p>
          <p>
            <strong>Stock:</strong>{" "}
            {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
          </p>
          {product.stock > 0 && (
            <div className="quantity-select">
              <label htmlFor="qty">Quantity:</label>
              <select
                id="qty"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()} // Prevent card from collapsing
              >
                {Array.from({ length: Math.min(10, product.stock) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>
          )}
          <button
            disabled={product.stock === 0}
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCart();
            }}
          >
            {product.stock > 0 ? "Add to Cart" : "Unavailable"}
          </button>
          {message && <p className="msg">{message}</p>}
        </div>
      )}
    </div>
  );
}