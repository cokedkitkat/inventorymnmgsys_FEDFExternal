import { useState, useEffect } from "react";

const API = "http://localhost:5000/api/products";
const empty = { product_id: "", product_name: "", category: "", unit_price: "", quantity: "" };

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(false);
  const [filter, setFilter] = useState("");
  const [categories, setCategories] = useState([]);

const load = async () => {
  const url = filter ? `${API}?category=${encodeURIComponent(filter)}` : API;
  const res = await fetch(url);
  setProducts(await res.json());

  const all = await (await fetch(API)).json();
  setCategories([...new Set(all.map((p) => p.category))]);
};

  useEffect(() => {
    load();
  }, [filter]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `${API}/${form.product_id}` : API;
    await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm(empty);
    setEditing(false);
    load();
  };

  const handleEdit = (p) => {
    setForm(p);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    load();
  };

  const totalValue = products.reduce((sum, p) => sum + p.unit_price * p.quantity, 0);

  return (
    <div style={{ padding: 20 }}>
      <h2>Inventory Management System</h2>

      <form onSubmit={handleSubmit}>
        <input name="product_id" placeholder="Product ID" value={form.product_id} onChange={handleChange} disabled={editing} required />
        <input name="product_name" placeholder="Product Name" value={form.product_name} onChange={handleChange} required />
        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required />
        <input name="unit_price" type="number" placeholder="Unit Price" value={form.unit_price} onChange={handleChange} required />
        <input name="quantity" type="number" placeholder="Quantity" value={form.quantity} onChange={handleChange} required />
        <button type="submit">{editing ? "Update" : "Add"}</button>
      </form>

      <p>
      Filter by category:{" "}
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      <option value="">All</option>
      {categories.map((c) => (
      <option key={c} value={c}>{c}</option>
    ))}
  </select>
</p>

      <div style={{ overflowX: "auto" }}>
        <table border="1" cellPadding="6" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.product_id} style={{ backgroundColor: p.quantity < 5 ? "#ffcccc" : "white" }}>
                <td>{p.product_id}</td>
                <td>{p.product_name}</td>
                <td>{p.category}</td>
                <td>{p.unit_price}</td>
                <td>{p.quantity}</td>
                <td>
                  <button onClick={() => handleEdit(p)}>Edit</button>
                  <button onClick={() => handleDelete(p.product_id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Total Inventory Value: {totalValue.toFixed(2)}</h3>
    </div>
  );
}
