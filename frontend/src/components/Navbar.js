import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import logoImage from './Intellicart logo.png'; // <-- 1. IMPORT THE IMAGE

export default function Navbar({ user, onLogout, onSearch }) {
  const [query, setQuery] = useState("");
  const location = useLocation();

  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    if (onSearch) onSearch(value); // Call parent (App.js) function
  };

  return (
    <nav className="navbar">
      <div className="logo">
        {/* 2. REPLACE TEXT WITH IMAGE TAG */}
        <Link to="/">
          <img src={logoImage} alt="IntelliCart Logo" className="logo-image" />
        </Link>
      </div>

      {/* Conditionally render search bar only on homepage */}
      {location.pathname === '/' && (
        <input
          className="search"
          type="text"
          placeholder="Search products..."
          value={query}
          onChange={handleSearch}
        />
      )}

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/about">About Us</Link> {/* 1. MOVED HERE */}
        <Link to="/cart" className="cart-btn">Cart</Link>
        {user && <Link to="/orders">Orders</Link>}
        {user && user.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
        {user ? (
          <button onClick={onLogout} className="logout-btn">Logout</button>
        ) : (
          <Link to="/auth">Login</Link>
        )}
      </div>
    </nav>
  );
}