import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Buy.css";

export default function Buy({ user }) {
  const { productId, qty } = useParams(); // Get qty from URL params
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [isOrderConfirmed, setIsOrderConfirmed] = useState(false); // New state to control timer start
  const selectedQty = parseInt(qty, 10);

  useEffect(() => {
    // Fetch product details
    axios.get(`http://localhost:5000/api/products/${productId}`).then((res) => {
      setProduct(res.data);
    });
  }, [productId]);

  const handlePay = async () => {
    // --- CHANGE HERE ---
    // Role check has been removed. Now only checks if a user is logged in.
    if (!user) {
      setMessage("Please log in to place an order.");
      return;
    }
    // --- END CHANGE ---

    if (product.stock < selectedQty) {
        setMessage("Not enough stock for this quantity.");
        return;
    }
    try {
      // Make the API call to create the order
      const res = await axios.post("http://localhost:5000/api/orders", {
        user_id: user.id, // Pass user_id to the backend
        product_id: product.id,
        qty: selectedQty,
      });

      if (res.data.id) {
        setMessage("Order placed successfully! Redirecting to your orders...");
        setIsOrderConfirmed(true); // Start the timer visually (though backend handles actual delivery)
        // Redirect to orders page after a short delay
        setTimeout(() => {
          navigate("/orders");
        }, 3000);
      }
    } catch (err) {
      setMessage(err.response?.data?.error || "Error processing payment.");
    }
  };

  if (!product) {
    return <div>Loading product details...</div>;
  }

  return (
    <div className="buy-page">
      <h1>Confirm Your Order</h1>
      <div className="buy-details">
        <img
        src={product.image || `https://via.placeholder.com/200?text=${product.name}`}
        alt={product.name}
        />
        <div className="info">
          <h3>{product.name}</h3>
          <p className="price">₹{product.price * selectedQty}</p>
          <p className="desc">{product.description}</p>
          <p className="quantity-selected">
            <strong>Quantity:</strong> {selectedQty}
          </p>
          <p className="stock">
            <strong>Available Stock:</strong>{" "}
            {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
          </p>
          {isOrderConfirmed && (
            <p className="delivery-status">
              Your order is processing! See details on "My Orders" page.
            </p>
          )}
        </div>
      </div>
      <div className="actions">
        <button
          onClick={handlePay}
          disabled={isOrderConfirmed || product.stock < selectedQty}
        >
          {isOrderConfirmed ? "Order Confirmed" : "Pay Now"}
        </button>
        <button onClick={() => navigate("/cart")}>Cancel</button>
      </div>
      {message && <p className="msg">{message}</p>}
    </div>
  );
}