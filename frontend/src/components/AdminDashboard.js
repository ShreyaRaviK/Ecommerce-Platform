import React, { useState } from "react";
import ProductManagement from "./ProductManagement";
import OrderManagement from "./OrderManagement";
// import { useNavigate } from "react-router-dom"; // <-- REMOVED THIS IMPORT
import "./AdminDashboard.css";

export default function AdminDashboard({ user }) {
  const [activeTab, setActiveTab] = useState("products"); // 'products' or 'orders'
  // const navigate = useNavigate(); // <-- REMOVED THIS HOOK

  if (!user || user.role !== "admin") {
    return (
      <div className="admin-unauthorized">
        <h2>Access Denied</h2>
        <p>You do not have administrative privileges to view this page.</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* --- REMOVED BUTTON --- */}

      <h1>Admin Dashboard</h1>
      <div className="admin-tabs">
        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          Product Management
        </button>
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Order Management
        </button>
      </div>

      <div className="admin-content">
        {activeTab === "products" && <ProductManagement user={user} />}
        {activeTab === "orders" && <OrderManagement user={user} />}
      </div>
    </div>
  );
}