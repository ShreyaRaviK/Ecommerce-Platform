import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./Orders.css";

export default function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/orders/${user.id}`);
      setOrders(res.data);
    } catch (err) {
      setMessage("Error fetching orders.");
    }
  };

  useEffect(() => {
    fetchOrders();

    const socket = io("http://localhost:5000");

    socket.on("order_created", (newOrder) => {
      if (newOrder.user_id === user.id) {
        setOrders((prevOrders) => [newOrder, ...prevOrders]);
      }
    });

    return () => socket.disconnect();
  }, [user.id]);

  useEffect(() => {
    const timers = {};

    orders.forEach((order) => {
      if (order.state === "processing") {
        const calculateRemainingTime = () => {
          const now = Math.floor(Date.now() / 1000);
          const timeLeft = order.delivery_eta - now;
          if (timeLeft <= 0) {
            clearInterval(timers[order.id]);
            setOrders((prevOrders) =>
              prevOrders.map((o) =>
                o.id === order.id ? { ...o, state: "delivered", timeLeft: 0 } : o
              )
            );
            return 0;
          }
          return timeLeft;
        };

        let timeLeft = calculateRemainingTime();
        if (timeLeft > 0) {
          timers[order.id] = setInterval(() => {
            setOrders((prevOrders) =>
              prevOrders.map((o) =>
                o.id === order.id ? { ...o, timeLeft: calculateRemainingTime() } : o
              )
            );
          }, 1000);
        } else {
          setOrders((prevOrders) =>
            prevOrders.map((o) =>
              o.id === order.id ? { ...o, state: "delivered", timeLeft: 0 } : o
            )
          );
        }
      }
    });

    return () => {
      Object.values(timers).forEach(clearInterval);
    };
  }, [orders]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  return (
    <div className="orders-page">
      <h1>My Orders</h1>

      {message && <p className="msg error">{message}</p>}
      {orders.length === 0 ? (
        <p>You have no orders yet.</p>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <div key={order.id} className={`order-card ${order.state}`}>
              <div className="order-info">
                <h3>{order.product_name}</h3>
                <p>Quantity: {order.qty}</p>
                <p>Price: ₹{order.product_price * order.qty}</p>
                <p>Order Date: {new Date(order.createdAt * 1000).toLocaleString()}</p>
                <p className="status">
                  <strong>Status:</strong>{" "}
                  {order.state === "processing" && order.timeLeft > 0
                    ? `Processing (Delivering in ${formatTime(order.timeLeft)})`
                    : "Delivered"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}