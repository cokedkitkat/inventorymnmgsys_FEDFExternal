const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "2500039053",
  database: "inventory_db",
});

db.connect((err) => {
  if (err) throw err;
  console.log("MySQL connected");
});

// Get all products (optional filter by category)
app.get("/api/products", (req, res) => {
  const { category } = req.query;
  let sql = "SELECT * FROM products";
  const params = [];
  if (category) {
    sql += " WHERE category = ?";
    params.push(category);
  }
  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// Add a product
app.post("/api/products", (req, res) => {
  const { product_id, product_name, category, unit_price, quantity } = req.body;
  db.query(
    "INSERT INTO products VALUES (?, ?, ?, ?, ?)",
    [product_id, product_name, category, unit_price, quantity],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product added" });
    }
  );
});

// Update a product
app.put("/api/products/:id", (req, res) => {
  const { product_name, category, unit_price, quantity } = req.body;
  db.query(
    "UPDATE products SET product_name=?, category=?, unit_price=?, quantity=? WHERE product_id=?",
    [product_name, category, unit_price, quantity, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product updated" });
    }
  );
});

// Delete a product
app.delete("/api/products/:id", (req, res) => {
  db.query("DELETE FROM products WHERE product_id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Product deleted" });
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));
