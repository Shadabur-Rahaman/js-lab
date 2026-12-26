require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const PRICE_RE = /^\d+(\.\d{1,2})?$/;

function createApp(customPool) {
  const app = express();
  const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
  app.use(express.json({ limit: "16kb" }));
  app.use((err, _req, res, next) => {
    if (err && err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    next(err);
  });

  const pool =
    customPool ||
    mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "inventory_db",
      waitForConnections: true,
      connectionLimit: 10,
    });

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.execute("SELECT 1");
      res.json({ ok: true, database: "connected" });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable." });
    }
  });

  app.get("/api/items", async (_req, res) => {
    try {
      const [rows] = await pool.execute(
        "SELECT id, item_name, quantity, price, notes, created_at FROM items ORDER BY id DESC"
      );
      return res.json({ items: rows });
    } catch (err) {
      console.error("GET /api/items failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to load inventory right now." });
    }
  });

  app.post("/api/items", async (req, res) => {
    const itemName = typeof req.body?.item_name === "string" ? req.body.item_name.trim() : "";
    const notes =
      req.body?.notes === undefined || req.body?.notes === null
        ? ""
        : typeof req.body.notes === "string"
        ? req.body.notes.trim()
        : null;

    const rawQty = req.body?.quantity;
    const rawPrice = req.body?.price;

    const quantity =
      typeof rawQty === "boolean" || rawQty === "" || rawQty === null || rawQty === undefined
        ? NaN
        : Number(rawQty);

    const priceStr =
      typeof rawPrice === "number"
        ? String(rawPrice)
        : typeof rawPrice === "string"
        ? rawPrice.trim()
        : "";
    const price = typeof rawPrice === "boolean" || !priceStr ? NaN : Number(priceStr);

    const details = {};
    if (!itemName) details["item-name"] = "Item name is required.";
    else if (itemName.length > 120) details["item-name"] = "Item name must be 120 characters or fewer.";

    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000000) {
      details.quantity = "Quantity must be an integer greater than 0.";
    }

    if (!Number.isFinite(price) || price <= 0 || price > 99999999.99 || !PRICE_RE.test(priceStr)) {
      details.price = "Price must be a valid number greater than 0 (up to 2 decimal places).";
    }

    if (notes === null || notes.length > 300) {
      details.notes = "Notes must be text of 300 characters or fewer.";
    }

    if (Object.keys(details).length > 0) {
      return res.status(400).json({ error: "Please fix the invalid fields.", details });
    }

    try {
      const fixedPrice = price.toFixed(2);
      const [result] = await pool.execute(
        "INSERT INTO items (item_name, quantity, price, notes) VALUES (?, ?, ?, ?)",
        [itemName, quantity, fixedPrice, notes]
      );
      return res.status(201).json({
        id: result.insertId,
        item: { id: result.insertId, item_name: itemName, quantity, price: fixedPrice, notes },
        message: "Item added to inventory!",
      });
    } catch (err) {
      console.error("POST /api/items failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to save inventory item right now." });
    }
  });

  return { app, pool };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3004;
  const { app } = createApp();
  app.listen(PORT, () => console.log(`Inventory Management backend at http://localhost:${PORT}`));
}

module.exports = { createApp };
