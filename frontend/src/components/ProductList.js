import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ProductCard from "./ProductCard";
// import Navbar from "./Navbar"; // 1. REMOVED Navbar import
import "./ProductList.css";

// 2. REMOVED `onLogout` prop, ADDED `searchQuery` prop
export default function ProductList({ user, searchQuery }) {
  const [products, setProducts] = useState([]);
  // 3. REMOVED local search state

  useEffect(() => {
    // Fetch initial products
    axios.get("http://localhost:5000/api/products").then(res => {
      setProducts(res.data);
    });

    // Connect socket for real-time updates
    const socket = io("http://localhost:5000");
    socket.on("product_updated", (update) => {
      setProducts(prev =>
        prev.map(p => (p.id === update.id ? { ...p, ...update } : p))
      );
    });
    socket.on("product_created", (p) => {
      setProducts(prev => [...prev, p]);
    });

    return () => socket.disconnect();
  }, []);

  // 4. This filter now uses the `searchQuery` PROP
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* 5. REMOVED the Navbar component from here */}
      
      <div className="product-list">
        {filteredProducts.map(p => (
          <ProductCard key={p.id} product={p} user={user} />
        ))}
      </div>
    </>
  );
}