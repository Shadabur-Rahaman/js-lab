const API_BASE = "http://localhost:3004";
const PRICE_DECIMALS = /^\d+(\.\d{1,2})?$/;

function calculateTotalUnits(items) {
  let total = 0;
  for (const item of items) total += Number(item.quantity);
  return total;
}

function calculateInventoryValue(items) {
  let totalCents = 0;
  for (const item of items) {
    totalCents += Math.round(Number(item.price) * 100) * Number(item.quantity);
  }
  return totalCents / 100;
}

function getStockStatus(quantity) {
  if (quantity <= 0) return { label: "Out of Stock", cls: "badge status-out" };
  if (quantity <= 5) return { label: "Low Stock", cls: "badge status-low" };
  return { label: "In Stock", cls: "badge status-in" };
}

function renderInventory(items) {
  const tbody = document.getElementById("inventory-body");
  if (!tbody) return;
  tbody.textContent = "";

  const statProducts = document.getElementById("stat-products");
  const statUnits = document.getElementById("stat-units");
  const statValue = document.getElementById("stat-value");
  const statLow = document.getElementById("stat-low");

  let lowCount = 0;
  for (const item of items) {
    if (Number(item.quantity) <= 5) lowCount++;
  }

  if (statProducts) statProducts.textContent = String(items.length);
  if (statUnits) statUnits.textContent = String(calculateTotalUnits(items));
  if (statValue) statValue.textContent = "$" + calculateInventoryValue(items).toFixed(2);
  if (statLow) statLow.textContent = String(lowCount);

  if (!items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = "No inventory items yet. Click Add New Item to store your first product.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const item of items) {
    const qty = Number(item.quantity);
    const price = Number(item.price);
    const status = getStockStatus(qty);

    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.textContent = item.item_name;

    const tdQty = document.createElement("td");
    tdQty.className = "num";
    tdQty.textContent = String(qty);

    const tdPrice = document.createElement("td");
    tdPrice.className = "num";
    tdPrice.textContent = "$" + price.toFixed(2);

    const tdLine = document.createElement("td");
    tdLine.className = "num";
    tdLine.textContent = "$" + ((Math.round(price * 100) * qty) / 100).toFixed(2);

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = status.cls;
    badge.textContent = status.label;
    tdStatus.appendChild(badge);

    const tdNotes = document.createElement("td");
    tdNotes.textContent = item.notes || "—";

    tr.append(tdName, tdQty, tdPrice, tdLine, tdStatus, tdNotes);
    tbody.appendChild(tr);
  }
}

async function loadInventory() {
  const tbody = document.getElementById("inventory-body");
  const statusEl = document.getElementById("inventory-status");
  if (!tbody) return;
  if (statusEl) statusEl.textContent = "Loading inventory from MySQL...";
  try {
    const response = await fetch(`${API_BASE}/api/items`);
    if (!response.ok) throw new Error("Failed to load");
    const data = await response.json();
    const items = Array.isArray(data.items) ? data.items : [];
    renderInventory(items);
    if (statusEl) statusEl.textContent = `Showing ${items.length} item(s) loaded from inventory_db.`;
  } catch {
    renderInventory([]);
    if (statusEl) {
      statusEl.textContent = "Cannot connect to inventory server on localhost:3004. Start backend/server.js and click Refresh.";
    }
  }
}

const refreshBtn = document.getElementById("refresh-btn");
if (refreshBtn) refreshBtn.addEventListener("click", () => void loadInventory());
if (document.getElementById("inventory-body")) void loadInventory();

function validateItem({ itemName, rawQty, rawPrice, notes }) {
  const errors = {};
  const quantity = rawQty === "" ? NaN : Number(rawQty);
  const price = rawPrice === "" ? NaN : Number(rawPrice);

  if (!itemName) errors["item-name"] = "Item name is required.";
  else if (itemName.length > 120) errors["item-name"] = "Item name must be 120 characters or fewer.";

  if (!rawQty) errors.quantity = "Quantity is required.";
  else if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000000) {
    errors.quantity = "Quantity must be a whole number greater than 0.";
  }

  if (!rawPrice) errors.price = "Price is required.";
  else if (!Number.isFinite(price) || price <= 0 || price > 99999999.99 || !PRICE_DECIMALS.test(rawPrice)) {
    errors.price = "Enter a valid price greater than 0 (up to 2 decimal places, e.g. 12.50).";
  }

  if (notes.length > 300) errors.notes = "Notes must be 300 characters or fewer.";

  return { errors, quantity, price };
}

function showErrors(errors) {
  let first = null;
  for (const field of ["item-name", "quantity", "price", "notes"]) {
    const el = document.getElementById(field);
    const err = document.getElementById(field + "-error");
    const msg = errors[field] || "";
    err.textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg && !first) first = el;
  }
  if (first) first.focus();
}

function setFormStatus(text, kind = "") {
  const el = document.getElementById("form-status");
  if (!el) return;
  el.textContent = text;
  el.className = kind ? `status-${kind}` : "";
}

const itemForm = document.getElementById("item-form");
if (itemForm) {
  const saveBtn = document.getElementById("save-item-btn");
  itemForm.addEventListener("input", (event) => {
    const id = event.target?.id;
    const err = id ? document.getElementById(id + "-error") : null;
    if (err) {
      err.textContent = "";
      event.target.setAttribute("aria-invalid", "false");
    }
  });

  itemForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const itemName = document.getElementById("item-name").value.trim();
    const rawQty = document.getElementById("quantity").value.trim();
    const rawPrice = document.getElementById("price").value.trim();
    const notes = document.getElementById("notes").value.trim();

    const { errors, quantity, price } = validateItem({ itemName, rawQty, rawPrice, notes });
    showErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormStatus("Please fix the highlighted fields above.", "error");
      return;
    }

    saveBtn.disabled = true;
    setFormStatus("Saving item to inventory...");
    try {
      const response = await fetch(`${API_BASE}/api/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_name: itemName, quantity, price: price.toFixed(2), notes }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.details) showErrors(data.details);
        setFormStatus(data.error || "Could not add item.", "error");
        return;
      }
      itemForm.reset();
      showErrors({});
      setFormStatus(`Added "${data.item.item_name}" (#${data.id})! Open Inventory to view updated totals.`, "success");
    } catch {
      setFormStatus("Cannot reach inventory server on localhost:3004. Start backend/server.js and try again.", "error");
    } finally {
      saveBtn.disabled = false;
    }
  });
}
