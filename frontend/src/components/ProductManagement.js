import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./ProductManagement.css";

export default function ProductManagement({ user }) {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [editingProduct, setEditingProduct] = useState(null); // Product being edited

  useEffect(() => {
    // Fetch initial products
    axios.get("http://localhost:5000/api/products").then((res) => {
      setProducts(res.data);
    }).catch(err => {
      console.error("Error fetching products:", err);
      setMessage("Error fetching products.");
    });

    // Connect socket for real-time updates
    const socket = io("http://localhost:5000");
    socket.on("product_updated", (update) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === update.id ? { ...p, ...update } : p))
      );
    });
    socket.on("product_created", (p) => {
      setProducts((prev) => [...prev, p]);
    });

    return () => socket.disconnect();
  }, []);

  const handleChange = (e) => {
    setNewProduct({ ...newProduct, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditingProduct({ ...editingProduct, [e.target.name]: e.target.value });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await axios.post("http://localhost:5000/api/admin/products", newProduct, {
        headers: { "X-User-ID": user.id }
      });
      if (res.status === 201) {
        setMessage("Product added successfully! ✅");
        setNewProduct({ name: "", description: "", price: "", stock: "" });
      }
    } catch (err) {
      setMessage(err.response?.data?.error || "Error adding product.");
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!editingProduct) return;

    try {
      const res = await axios.put(`http://localhost:5000/api/admin/products/${editingProduct.id}`, editingProduct, {
        headers: { "X-User-ID": user.id }
      });
      if (res.status === 200) {
        setMessage(`Product "${editingProduct.name}" updated successfully! ✅`);
        setEditingProduct(null); // Exit editing mode
      }
    } catch (err) {
      setMessage(err.response?.data?.error || "Error updating product.");
    }
  };

  const handleRestock = async (productId) => {
    setMessage("");
    try {
      await axios.post(`http://localhost:5000/api/products/${productId}/restock`, {}, {
        headers: { "X-User-ID": user.id }
      });
      setMessage("Product restocked! ✅");
    } catch (err) {
      setMessage(err.response?.data?.error || "Error restocking product.");
    }
  };

  const handleDiscontinue = async (productId) => {
    setMessage("");
    try {
      await axios.post(`http://localhost:5000/api/products/${productId}/discontinue`, {}, {
        headers: { "X-User-ID": user.id }
      });
      setMessage("Product discontinued! 🚫");
    } catch (err) {
      setMessage(err.response?.data?.error || "Error discontinuing product.");
    }
  };


  return (
    <div className="product-management">
      <h2>Product Management</h2>

      {message && <p className="msg">{message}</p>}

      <div className="add-product-section">
        <h3>{editingProduct ? "Edit Product" : "Add New Product"}</h3>
        <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}>
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={editingProduct ? editingProduct.name : newProduct.name}
            onChange={editingProduct ? handleEditChange : handleChange}
            required
          />
          <textarea
            name="description"
            placeholder="Product Description"
            value={editingProduct ? editingProduct.description : newProduct.description}
            onChange={editingProduct ? handleEditChange : handleChange}
            required
          ></textarea>
          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            value={editingProduct ? editingProduct.price : newProduct.price}
            onChange={editingProduct ? handleEditChange : handleChange}
            step="0.01"
            min="0"
            required
          />
          <input
            type="number"
            name="stock"
            placeholder="Stock Quantity"
            value={editingProduct ? editingProduct.stock : newProduct.stock}
            onChange={editingProduct ? handleEditChange : handleChange}
            min="0"
            required
          />
          <button type="submit">
            {editingProduct ? "Update Product" : "Add Product"}
          </button>
          {editingProduct && (
            <button type="button" onClick={() => setEditingProduct(null)} className="cancel-edit">
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="product-list-admin">
        <h3>Existing Products</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>State</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>₹{p.price}</td>
                <td>{p.stock}</td>
                <td>{p.state}</td>
                <td className="product-actions">
                  <button onClick={() => setEditingProduct({ ...p })}>Edit</button>
                  <button onClick={() => handleRestock(p.id)} disabled={p.state === 'active'}>Restock</button>
                  <button onClick={() => handleDiscontinue(p.id)} disabled={p.state === 'discontinued'}>Discontinue</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
