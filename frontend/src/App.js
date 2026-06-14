import React, { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import Auth from "./components/Auth";
import Buy from "./components/Buy";
import Orders from "./components/Orders";
import AdminDashboard from "./components/AdminDashboard";
import About from "./components/About"; // 1. IMPORT THE NEW ABOUT COMPONENT
import Navbar from "./components/Navbar";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleLogin = (userData) => {
    setUser(userData);
    navigate("/");
  };

  const handleLogout = () => {
    setUser(null);
    setSearchQuery("");
    navigate("/");
  };

  return (
    <>
      {user ? (
        <div>
          <Navbar
            user={user}
            onLogout={handleLogout}
            onSearch={setSearchQuery}
          />

          <Routes>
            <Route
              path="/"
              element={<ProductList user={user} searchQuery={searchQuery} />}
            />
            <Route path="/cart" element={<Cart user={user} />} />
            <Route path="/buy/:productId/:qty" element={<Buy user={user} />} />
            <Route path="/orders" element={<Orders user={user} />} />
            <Route path="/admin" element={<AdminDashboard user={user} />} />
            <Route path="/about" element={<About />} /> {/* 2. ADD THE NEW ROUTE */}
          </Routes>
        </div>
      ) : (
        <div className="center-container">
          <Auth onLogin={handleLogin} />
        </div>
      )}
    </>
  );
}

export default App;