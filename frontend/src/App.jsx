import { useState, useEffect } from "react";

const API = "http://localhost:5000/api/products";
const empty = { product_id: "", product_name: "", category: "", unit_price: "", quantity: "" };

const money = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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

  const handleCancel = () => {
    setForm(empty);
    setEditing(false);
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    load();
  };

  const totalValue = products.reduce((sum, p) => sum + p.unit_price * p.quantity, 0);
  const lowStockCount = products.filter((p) => p.quantity < 5).length;
  const maxQuantity = Math.max(1, ...products.map((p) => Number(p.quantity)));

  return (
    <div className="page">
      <h1 className="page-title">Inventory management</h1>

      <div className="layout">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <h2 className="form-title">{editing ? "Edit product" : "Add a product"}</h2>

          <label className="field">
            <span className="field-label">Product ID</span>
            <input
              className="field-input"
              name="product_id"
              value={form.product_id}
              onChange={handleChange}
              disabled={editing}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Product name</span>
            <input
              className="field-input"
              name="product_name"
              value={form.product_name}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Category</span>
            <input
              className="field-input"
              name="category"
              list="category-options"
              value={form.category}
              onChange={handleChange}
              required
            />
            <datalist id="category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Unit price</span>
              <input
                className="field-input"
                name="unit_price"
                type="number"
                value={form.unit_price}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span className="field-label">Quantity</span>
              <input
                className="field-input"
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              {editing ? "Save changes" : "Add product"}
            </button>
            {editing && (
              <button className="btn btn-quiet" type="button" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <main>
          <section className="panel summary" aria-label="Summary">
            <div className="stat">
              <p className="stat-label">Total inventory value</p>
              <p className="stat-value stat-value-large">{money(totalValue)}</p>
              <p className="stat-note">{filter ? `Category: ${filter}` : "All categories"}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Products</p>
              <p className="stat-value">{products.length}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Low stock</p>
              <p className="stat-value stat-value-low">{lowStockCount}</p>
              <p className="stat-note">Fewer than 5 units</p>
            </div>
          </section>

          <section className="panel">
            <div className="toolbar">
              <label className="toolbar-label" htmlFor="category-filter">
                Filter by category
              </label>
              <select
                id="category-filter"
                className="toolbar-select"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Product name</th>
                    <th>Category</th>
                    <th className="num">Unit price</th>
                    <th className="num">Quantity</th>
                    <th className="actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const low = p.quantity < 5;
                    return (
                      <tr key={p.product_id} className={low ? "row-low" : ""}>
                        <td data-label="Product ID">{p.product_id}</td>
                        <td data-label="Product name">
                          <span className="product-name">{p.product_name}</span>
                          {low && <span className="tag-low">Low stock</span>}
                        </td>
                        <td data-label="Category">{p.category}</td>
                        <td data-label="Unit price" className="num">
                          {money(p.unit_price)}
                        </td>
                        <td data-label="Quantity" className="num">
                          <span className="qty">
                            <span className="gauge" aria-hidden="true">
                              <span
                                className="gauge-fill"
                                style={{ width: `${Math.min(100, (p.quantity / maxQuantity) * 100)}%` }}
                              />
                            </span>
                            <span className="qty-number">{p.quantity}</span>
                          </span>
                        </td>
                        <td className="actions">
                          <button className="btn btn-quiet btn-small" onClick={() => handleEdit(p)}>
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-small"
                            onClick={() => handleDelete(p.product_id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {products.length === 0 && (
                <p className="empty">No products yet. Use the form to add your first product.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
