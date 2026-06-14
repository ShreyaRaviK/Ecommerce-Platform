import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./OrderManagement.css";

export default function OrderManagement({ user }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const fetchAllOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/orders", {
        headers: { "X-User-ID": user.id }
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Error fetching all orders:", err);
      setMessage(err.response?.data?.error || "Error fetching all orders.");
    }
  };

  useEffect(() => {
    fetchAllOrders();

    const socket = io("http://localhost:5000");

    socket.on("order_created", (newOrder) => {
        setOrders((prevOrders) => [newOrder, ...prevOrders]); // Add new order to the top
    });

    return () => socket.disconnect(); // Changed from log_disconnect_error to disconnect()
  }, [user.id]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const getDeliveryStatus = (order) => {
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const timeLeft = order.delivery_eta - nowInSeconds;

    if (order.state === "processing" && timeLeft > 0) {
      return `Processing (Delivering in ${formatTime(timeLeft)})`;
    } else {
      return "Delivered";
    }
  };

  return (
    <div className="order-management">
      <h2>All Orders</h2>

      {message && <p className="msg error">{message}</p>}

      {orders.length === 0 ? (
        <p>No orders to display.</p>
      ) : (
        <div className="order-list-admin">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>User ID</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Order Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className={order.state === "delivered" ? "delivered" : "processing"}>
                  <td>{order.id}</td>
                  <td>{order.user_id}</td>
                  <td>{order.product_name}</td>
                  <td>{order.qty}</td>
                  <td>₹{order.product_price * order.qty}</td>
                  <td>{getDeliveryStatus(order)}</td>
                  <td>{new Date(order.createdAt * 1000).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
