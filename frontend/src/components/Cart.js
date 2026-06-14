import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import "./Cart.css";

export default function Cart({ user }) {
  const [cart, setCart] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/cart/${user.id}`);
      setCart(res.data.cart || {});
    } catch (err) {
      setMessage("Error fetching cart.");
    }
  };

  const handleBuy = (item) => {
    navigate(`/buy/${item.product_id}/${item.qty}`);
  };

  const handleQtyChange = async (productId, newQty, maxStock) => {
    if (newQty > maxStock) {
      setMessage(`Cannot add more than ${maxStock} items.`);
      return;
    }
    if (newQty < 1) return;

    try {
      await axios.post("http://localhost:5000/api/cart/add", {
        user_id: user.id,
        product_id: productId,
        qty: newQty,
      });
      fetchCart();
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.error || "Error updating quantity.");
    }
  };

  useEffect(() => {
    fetchCart();

    const socket = io("http://localhost:5000");
    socket.on("cart_updated", (data) => {
      if (data.user_id === user.id) {
        fetchCart();
      }
    });

    return () => socket.disconnect();
  }, [user.id]);

  return (
    <div className="cart-page">
      <h1>My Cart</h1>
      {Object.keys(cart).length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <table className="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(cart).map((item) => (
              <tr key={item.product_id}>
                <td>{item.name}</td>
                <td>₹{item.price}</td>
                <td>
                  <select
                    value={item.qty}
                    onChange={(e) =>
                      handleQtyChange(
                        item.product_id,
                        parseInt(e.target.value),
                        item.max_stock
                      )
                    }
                  >
                    {Array.from(
                      { length: Math.min(10, item.max_stock) },
                      (_, i) => i + 1
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </td>
                <td>₹{item.qty * item.price}</td>
                <td>
                  <button onClick={() => handleBuy(item)}>Buy</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {message && <p className="msg">{message}</p>}
    </div>
  );
}