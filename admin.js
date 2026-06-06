var API_BASE_URL = window.API_BASE_URL || "http://localhost:5000";
let activeTab = "dashboard";
let currentOrderViewing = null;

document.addEventListener("DOMContentLoaded", () => {
  // Session validation check
  const token = localStorage.getItem("velra_admin_token");
  if (token) {
    // Attempt parsing token payload for profile metadata
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      document.getElementById("profile-name").textContent = payload.name || "Velra Admin";
      document.getElementById("profile-role").textContent = (payload.role || "Admin").toUpperCase();
    } catch (e) {
      console.error("Failed to parse admin profile details from JWT", e);
    }
    showAdminLayout();
    switchTab("dashboard");
  } else {
    showLoginLayout();
  }

  // Handle Login submission
  const loginForm = document.getElementById("admin-login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("admin-email").value;
      const password = document.getElementById("admin-password").value;

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const result = await response.json();

        if (result.status === "success" && result.data.token) {
          localStorage.setItem("velra_admin_token", result.data.token);
          
          document.getElementById("profile-name").textContent = result.data.admin.name;
          document.getElementById("profile-role").textContent = result.data.admin.role.toUpperCase();

          showToast("🌿 Session authenticated successfully");
          showAdminLayout();
          switchTab("dashboard");
        } else {
          throw new Error(result.message || "Invalid email credentials or password");
        }
      } catch (error) {
        showToast("❌ Authentication failed: " + error.message);
      }
    });
  }
});

function showLoginLayout() {
  document.getElementById("login-section").style.display = "flex";
  document.getElementById("admin-layout").style.display = "none";
}

function showAdminLayout() {
  document.getElementById("login-section").style.display = "none";
  document.getElementById("admin-layout").style.display = "flex";
}

window.logoutAdmin = function() {
  localStorage.removeItem("velra_admin_token");
  showToast("Logged out secure session");
  showLoginLayout();
};

// Routing for Tabs switcher
window.switchTab = function(tabId) {
  activeTab = tabId;
  
  // Update sidebar active classes
  const menuItems = document.querySelectorAll(".nav-menu .nav-item");
  menuItems.forEach(item => {
    item.classList.remove("active");
  });
  
  const activeNavItem = document.getElementById(`nav-${tabId}`);
  if (activeNavItem) activeNavItem.classList.add("active");

  // Toggle visible panels
  const panels = document.querySelectorAll(".tab-panel");
  panels.forEach(p => {
    p.classList.remove("active");
  });

  const targetPanel = document.getElementById(`panel-${tabId}`);
  if (targetPanel) targetPanel.classList.add("active");

  // Load appropriate resources
  if (tabId === "dashboard") {
    loadDashboardData();
  } else if (tabId === "products") {
    loadProducts();
  } else if (tabId === "inventory") {
    loadInventory();
  } else if (tabId === "orders") {
    loadOrders();
  } else if (tabId === "customers") {
    loadCustomers();
  } else if (tabId === "reports") {
    loadReports();
  } else if (tabId === "settings") {
    loadSettings();
  }
};

// Modals display controls
window.openModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = "flex";
  }
};

window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = "none";
  }
};

// Fetch helper with token authorization headers
async function adminFetch(endpoint, options = {}) {
  const token = localStorage.getItem("velra_admin_token");
  if (!token) {
    logoutAdmin();
    return null;
  }

  const defaultHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };

  options.headers = { ...defaultHeaders, ...options.headers };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    
    if (response.status === 401) {
      logoutAdmin();
      throw new Error("Session expired. Please log in again.");
    }
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`adminFetch error on ${endpoint}:`, error);
    showToast(`❌ Error: ${error.message}`);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. DASHBOARD DATA LOADER
// ─────────────────────────────────────────────────────────────────────────────
async function loadDashboardData() {
  const result = await adminFetch("/api/v1/admin/dashboard");
  if (!result || result.status !== "success") return;

  const data = result.data;
  document.getElementById("stat-revenue").textContent = `₹${parseFloat(data.revenueThisMonth || 0).toLocaleString('en-IN')}`;
  document.getElementById("stat-orders").textContent = data.ordersToday || 0;
  document.getElementById("stat-pending").textContent = data.pendingOrders || 0;

  const lowStockCount = Array.isArray(data.lowStockProducts) ? data.lowStockProducts.length : 0;
  document.getElementById("stat-lowstock").textContent = lowStockCount;

  // Set date metadata
  const options = { month: 'long', year: 'numeric' };
  document.getElementById("dashboard-date").textContent = new Date().toLocaleDateString('en-IN', options);

  // Load Top Products table
  const topProductsTbody = document.querySelector("#top-products-table tbody");
  topProductsTbody.innerHTML = "";
  if (data.topSellingProducts && data.topSellingProducts.length > 0) {
    data.topSellingProducts.forEach(p => {
      topProductsTbody.innerHTML += `
        <tr>
          <td style="font-weight: 600; color: var(--forest-green);">${p.product_name}</td>
          <td>${p.total_sold} units</td>
          <td style="font-weight: 600;">₹${parseFloat(p.total_revenue).toLocaleString('en-IN')}</td>
        </tr>
      `;
    });
  } else {
    topProductsTbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color: var(--text-muted);">No sales data registered</td></tr>`;
  }

  // Load Recent Orders table
  const recentOrdersTbody = document.querySelector("#recent-orders-table tbody");
  recentOrdersTbody.innerHTML = "";
  if (data.recent_orders && data.recent_orders.length > 0) {
    data.recent_orders.forEach(o => {
      let badgeClass = "badge-info";
      if (o.order_status === "Delivered") badgeClass = "badge-success";
      if (o.order_status === "Cancelled" || o.order_status === "Returned") badgeClass = "badge-danger";
      if (o.order_status === "Shipped" || o.order_status === "Packed") badgeClass = "badge-warning";

      recentOrdersTbody.innerHTML += `
        <tr style="cursor: pointer;" onclick="openOrderDetails('${o.order_id}')">
          <td style="font-family: monospace; font-weight: 700; color: var(--forest-green);">${o.order_id}</td>
          <td>${o.customer_name || 'Guest Customer'}</td>
          <td style="font-weight: 600;">₹${parseFloat(o.total).toLocaleString('en-IN')}</td>
          <td><span class="badge ${badgeClass}">${o.order_status}</span></td>
        </tr>
      `;
    });
  } else {
    recentOrdersTbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No recent orders registered</td></tr>`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. PRODUCT CATALOG MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────
async function loadProducts() {
  const result = await adminFetch("/api/v1/admin/products");
  if (!result || result.status !== "success") return;

  const tbody = document.querySelector("#products-table tbody");
  tbody.innerHTML = "";
  result.data.forEach(p => {
    let badgeClass = "badge-success";
    if (p.status === "inactive") badgeClass = "badge-warning";
    if (p.status === "out_of_stock") badgeClass = "badge-danger";

    tbody.innerHTML += `
      <tr>
        <td style="font-family: monospace; font-weight: 600;">${p.sku}</td>
        <td style="font-weight: 600; color: var(--forest-green);">${p.name}</td>
        <td style="text-transform: capitalize;">${p.category}</td>
        <td>${p.weight || '25g'}</td>
        <td style="font-weight: 600;">₹${parseFloat(p.price).toFixed(2)}</td>
        <td>${p.stock_quantity} units</td>
        <td><span class="badge ${badgeClass}">${p.status.replace('_', ' ')}</span></td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openEditProductModal(${p.id})">Edit</button>
            <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="deleteProduct(${p.id})">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });
}

window.openAddProductModal = function() {
  document.getElementById("form-add-product").reset();
  openModal("modal-add-product");
};

window.submitAddProduct = async function(event) {
  event.preventDefault();
  const payload = {
    sku: document.getElementById("add-sku").value,
    name: document.getElementById("add-name").value,
    category: document.getElementById("add-category").value,
    weight: document.getElementById("add-weight").value,
    price: parseFloat(document.getElementById("add-price").value),
    stockQuantity: parseInt(document.getElementById("add-stock").value),
    description: document.getElementById("add-description").value,
  };

  const result = await adminFetch("/api/v1/products", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (result && result.status === "success") {
    showToast("🌿 Product created successfully!");
    closeModal("modal-add-product");
    loadProducts();
  }
};

window.openEditProductModal = async function(id) {
  const result = await adminFetch(`/api/v1/products/${id}`);
  if (!result || result.status !== "success") return;

  const p = result.data;
  document.getElementById("edit-id").value = p.id;
  document.getElementById("edit-sku").value = p.sku;
  document.getElementById("edit-name").value = p.name;
  document.getElementById("edit-category").value = p.category;
  document.getElementById("edit-weight").value = p.weight;
  document.getElementById("edit-price").value = p.price;
  document.getElementById("edit-status").value = p.status;
  document.getElementById("edit-description").value = p.description || "";

  openModal("modal-edit-product");
};

window.submitEditProduct = async function(event) {
  event.preventDefault();
  const id = document.getElementById("edit-id").value;
  const payload = {
    name: document.getElementById("edit-name").value,
    category: document.getElementById("edit-category").value,
    weight: document.getElementById("edit-weight").value,
    price: parseFloat(document.getElementById("edit-price").value),
    status: document.getElementById("edit-status").value,
    description: document.getElementById("edit-description").value,
  };

  const result = await adminFetch(`/api/v1/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });

  if (result && result.status === "success") {
    showToast("🌿 Product changes updated!");
    closeModal("modal-edit-product");
    loadProducts();
  }
};

window.deleteProduct = async function(id) {
  if (!confirm("Are you sure you want to delete this product from catalog?")) return;

  const result = await adminFetch(`/api/v1/products/${id}`, {
    method: "DELETE"
  });

  if (result && result.status === "success") {
    showToast("🗑️ Product deleted successfully");
    loadProducts();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. INVENTORY CONTROLS
// ─────────────────────────────────────────────────────────────────────────────
async function loadInventory() {
  const result = await adminFetch("/api/v1/admin/products");
  if (!result || result.status !== "success") return;

  const tbody = document.querySelector("#inventory-table tbody");
  tbody.innerHTML = "";
  result.data.forEach(p => {
    let badgeClass = "badge-success";
    if (p.inventory_status === "Low Stock") badgeClass = "badge-warning";
    if (p.inventory_status === "Critical Stock" || p.inventory_status === "Out Of Stock") badgeClass = "badge-danger";

    const restockedDate = p.last_restocked_date ? new Date(p.last_restocked_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never';
    const soldDate = p.last_sold_date ? new Date(p.last_sold_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never';

    tbody.innerHTML += `
      <tr>
        <td style="font-family: monospace; font-weight: 600;">${p.sku}</td>
        <td style="font-weight: 600; color: var(--forest-green);">${p.name}</td>
        <td style="font-weight: 700;">${p.stock_quantity} units</td>
        <td>${p.reorder_level}</td>
        <td>${p.min_stock}</td>
        <td>${p.max_stock}</td>
        <td><span class="badge ${badgeClass}">${p.inventory_status}</span></td>
        <td style="font-size: 0.8rem; color: var(--text-muted);">${restockedDate}</td>
        <td style="font-size: 0.8rem; color: var(--text-muted);">${soldDate}</td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openAdjustStockModal(${p.id}, '${p.name.replace(/'/g, "\\'")}', '${p.sku}', ${p.stock_quantity})">Adjust</button>
            <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background-color: #ECE7D5;" onclick="openProductHistory(${p.id}, '${p.name.replace(/'/g, "\\'")}')">Logs</button>
          </div>
        </td>
      </tr>
    `;
  });
}

window.openAdjustStockModal = function(productId, productName, productSku, stockQty) {
  document.getElementById("adjust-product-id").value = productId;
  document.getElementById("adjust-product-name").textContent = productName;
  document.getElementById("adjust-product-sku").textContent = productSku;
  document.getElementById("adjust-product-qty").textContent = stockQty;
  document.getElementById("adjust-delta").value = "";
  document.getElementById("adjust-notes").value = "";
  
  openModal("modal-adjust-stock");
};

window.submitAdjustStock = async function(event) {
  event.preventDefault();
  const productId = parseInt(document.getElementById("adjust-product-id").value);
  const quantity = parseInt(document.getElementById("adjust-delta").value);
  const notes = document.getElementById("adjust-notes").value;

  const result = await adminFetch("/api/v1/admin/inventory/adjust", {
    method: "POST",
    body: JSON.stringify({ productId, quantity, notes })
  });

  if (result && result.status === "success") {
    showToast("📦 Stock level adjusted successfully!");
    closeModal("modal-adjust-stock");
    loadInventory();
  }
};

window.openProductHistory = async function(productId, productName) {
  const result = await adminFetch(`/api/v1/admin/inventory/history/${productId}`);
  if (!result || result.status !== "success") return;

  document.getElementById("history-header-details").textContent = `Viewing Stock Changes for: ${productName}`;
  const tbody = document.querySelector("#product-history-table tbody");
  tbody.innerHTML = "";
  
  if (result.data && result.data.length > 0) {
    result.data.forEach(h => {
      let typeBadge = "badge-info";
      if (h.transaction_type === "purchase") typeBadge = "badge-success";
      if (h.transaction_type === "sale") typeBadge = "badge-warning";
      if (h.transaction_type === "return") typeBadge = "badge-success";

      tbody.innerHTML += `
        <tr>
          <td style="font-size: 0.8rem;">${new Date(h.created_at).toLocaleString('en-IN')}</td>
          <td><span class="badge ${typeBadge}">${h.transaction_type}</span></td>
          <td style="font-weight:700;">${h.quantity > 0 ? '+' : ''}${h.quantity}</td>
          <td>${h.old_stock}</td>
          <td>${h.new_stock}</td>
          <td style="font-size: 0.8rem; font-family: monospace;">${h.created_by || 'system'}</td>
          <td>${h.notes || '-'}</td>
        </tr>
      `;
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No stock movements registered</td></tr>`;
  }
  
  openModal("modal-product-history");
};

window.openMovementsModal = async function() {
  const result = await adminFetch("/api/v1/admin/inventory/movements");
  if (!result || result.status !== "success") return;

  const tbody = document.querySelector("#all-movements-table tbody");
  tbody.innerHTML = "";
  
  if (result.data && result.data.length > 0) {
    result.data.forEach(h => {
      let typeBadge = "badge-info";
      if (h.transaction_type === "purchase") typeBadge = "badge-success";
      if (h.transaction_type === "sale") typeBadge = "badge-warning";
      if (h.transaction_type === "return") typeBadge = "badge-success";

      tbody.innerHTML += `
        <tr>
          <td style="font-size: 0.8rem;">${new Date(h.created_at).toLocaleString('en-IN')}</td>
          <td style="font-family: monospace;">${h.product_sku}</td>
          <td style="font-weight: 600; color: var(--forest-green);">${h.product_name}</td>
          <td><span class="badge ${typeBadge}">${h.transaction_type}</span></td>
          <td style="font-weight:700;">${h.quantity > 0 ? '+' : ''}${h.quantity}</td>
          <td>${h.old_stock}</td>
          <td>${h.new_stock}</td>
          <td style="font-size: 0.8rem; font-family: monospace;">${h.created_by || 'system'}</td>
          <td>${h.notes || '-'}</td>
        </tr>
      `;
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color: var(--text-muted);">No movement logs registered</td></tr>`;
  }
  
  openModal("modal-all-movements");
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. ORDER PROCESSING ENGINE
// ─────────────────────────────────────────────────────────────────────────────
async function loadOrders() {
  const filter = document.getElementById("orders-filter-select").value;
  const result = await adminFetch("/api/v1/admin/orders");
  if (!result || result.status !== "success") return;

  const tbody = document.querySelector("#orders-table tbody");
  tbody.innerHTML = "";
  
  const filteredOrders = filter === "All" ? result.data : result.data.filter(o => o.order_status === filter);

  if (filteredOrders && filteredOrders.length > 0) {
    filteredOrders.forEach(o => {
      let badgeClass = "badge-info";
      if (o.order_status === "Delivered") badgeClass = "badge-success";
      if (o.order_status === "Cancelled" || o.order_status === "Returned") badgeClass = "badge-danger";
      if (o.order_status === "Shipped" || o.order_status === "Packed") badgeClass = "badge-warning";

      tbody.innerHTML += `
        <tr>
          <td style="font-family: monospace; font-weight: 700; color: var(--forest-green);">${o.order_id}</td>
          <td style="font-family: monospace;">${o.invoice_no}</td>
          <td>
            <div style="font-weight: 600;">${o.customer_name || 'Guest'}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${o.customer_email || ''}</div>
          </td>
          <td style="font-size: 0.85rem;">${new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
          <td>${o.payment_method}</td>
          <td><span class="badge ${o.payment_status === 'Paid' ? 'badge-success' : 'badge-warning'}">${o.payment_status}</span></td>
          <td><span class="badge ${badgeClass}">${o.order_status}</span></td>
          <td style="font-weight: 600;">₹${parseFloat(o.total).toLocaleString('en-IN')}</td>
          <td>
            <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openOrderDetails('${o.order_id}')">Manage</button>
          </td>
        </tr>
      `;
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color: var(--text-muted);">No orders match filter query</td></tr>`;
  }
}

window.openOrderDetails = async function(orderId) {
  const result = await adminFetch(`/api/v1/orders/${orderId}`);
  if (!result || result.status !== "success") return;

  const o = result.data;
  currentOrderViewing = o;

  // Hydrate modal fields
  document.getElementById("ord-detail-id").textContent = o.order_id;
  document.getElementById("ord-detail-invoice").textContent = o.invoice_no;
  document.getElementById("ord-detail-cust-name").textContent = o.customer_name;
  document.getElementById("ord-detail-cust-email").textContent = o.customer_email;
  document.getElementById("ord-detail-cust-phone").textContent = o.customer_phone;
  document.getElementById("ord-detail-cust-addr").textContent = o.customer_address;
  document.getElementById("ord-detail-date").textContent = new Date(o.created_at).toLocaleString('en-IN');
  document.getElementById("ord-detail-method").textContent = o.payment_method;
  
  // Set badges
  const pStatusBadge = document.getElementById("ord-detail-pay-status");
  pStatusBadge.textContent = o.payment_status;
  pStatusBadge.className = `badge ${o.payment_status === 'Paid' ? 'badge-success' : 'badge-warning'}`;

  const oStatusBadge = document.getElementById("ord-detail-order-status");
  oStatusBadge.textContent = o.order_status;
  let oClass = "badge-info";
  if (o.order_status === "Delivered") oClass = "badge-success";
  if (o.order_status === "Cancelled" || o.order_status === "Returned") oClass = "badge-danger";
  if (o.order_status === "Shipped" || o.order_status === "Packed") oClass = "badge-warning";
  oStatusBadge.className = `badge ${oClass}`;

  // Hydrate items table
  const tbody = document.querySelector("#order-details-items-table tbody");
  tbody.innerHTML = "";
  if (o.items && o.items.length > 0) {
    o.items.forEach(item => {
      const price = parseFloat(item.unit_price || item.price || 0);
      const qty = parseInt(item.quantity || 1);
      tbody.innerHTML += `
        <tr>
          <td>${item.product_name}</td>
          <td>${item.weight || '25g'}</td>
          <td>₹${price.toFixed(0)}</td>
          <td>${qty}</td>
          <td style="text-align: right; font-weight: 600;">₹${(price * qty).toFixed(0)}</td>
        </tr>
      `;
    });
  }

  // Set totals
  document.getElementById("ord-detail-subtotal").textContent = `₹${parseFloat(o.subtotal).toFixed(2)}`;
  document.getElementById("ord-detail-shipping").textContent = `₹${parseFloat(o.shipping).toFixed(2)}`;
  document.getElementById("ord-detail-grand").textContent = `₹${parseFloat(o.total).toFixed(2)}`;

  // Select current order status in update select dropdown
  document.getElementById("ord-detail-status-update").value = o.order_status;

  openModal("modal-order-details");
};

window.submitUpdateOrderStatus = async function() {
  if (!currentOrderViewing) return;
  const newStatus = document.getElementById("ord-detail-status-update").value;

  const result = await adminFetch(`/api/v1/orders/${currentOrderViewing.order_id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status: newStatus })
  });

  if (result && result.status === "success") {
    showToast("🛍️ Order status updated successfully!");
    closeModal("modal-order-details");
    loadOrders();
    // Refresh dashboard stats in case order was cancelled or delivered
    loadDashboardData();
  }
};

window.printDetailsInvoice = function() {
  if (currentOrderViewing) {
    window.open(`invoice.html?orderId=${currentOrderViewing.order_id}`, "_blank");
  }
};

// ─────────────────────────────────────────────────────────────────────────────
async function loadCustomers() {
  const search = document.getElementById("cm-search").value || "";
  const filter = document.getElementById("cm-filter").value || "";
  const sort = document.getElementById("cm-sort").value || "";
  
  const capitalizedFilter = filter.charAt(0).toUpperCase() + filter.slice(1);
  const sortMap = {
    newest: 'Newest',
    oldest: 'Oldest',
    revenue: 'Highest Revenue',
    orders: 'Most Orders'
  };
  const mappedSort = sortMap[sort] || 'Newest';

  const query = new URLSearchParams({ search, filter: capitalizedFilter, sort: mappedSort }).toString();
  const [listResult, statsResult] = await Promise.all([
    adminFetch(`/api/v1/customers?${query}`),
    adminFetch(`/api/v1/customers?filter=All`)
  ]);

  if (statsResult && statsResult.status === "success" && statsResult.data) {
    const all = statsResult.data;
    const totalCount = all.filter(c => !c.is_deleted).length;
    const verifiedCount = all.filter(c => c.is_verified && !c.is_deleted).length;
    const unverifiedCount = all.filter(c => !c.is_verified && !c.is_deleted).length;
    const deletedCount = all.filter(c => c.is_deleted).length;

    document.getElementById("cs-total").textContent = totalCount;
    document.getElementById("cs-verified").textContent = verifiedCount;
    document.getElementById("cs-unverified").textContent = unverifiedCount;
    document.getElementById("cs-deleted").textContent = deletedCount;
  }

  if (!listResult || listResult.status !== "success") return;

  const tbody = document.querySelector("#customers-table tbody");
  tbody.innerHTML = "";

  // Reset the select all checkbox
  const selectAllCheckbox = document.getElementById("cm-select-all");
  if (selectAllCheckbox) selectAllCheckbox.checked = false;

  if (listResult.data && listResult.data.length > 0) {
    listResult.data.forEach(c => {
      const totalOrders = c.total_orders || 0;
      const totalSpend = parseFloat(c.total_spend || c.total_revenue || c.revenue || c.total_spent || 0);
      const joinedDate = new Date(c.created_at).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      let statusBadge = "";
      if (c.is_deleted) {
        statusBadge = `<span class="badge badge-danger" style="background:#FFEBEE; color:#D32F2F; border:1px solid #EF9A9A; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem;">Deleted</span>`;
      } else if (c.is_verified) {
        statusBadge = `<span class="badge badge-success" style="background:#E8F5E9; color:#2E7D32; border:1px solid #A5D6A7; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem;">Verified</span>`;
      } else {
        statusBadge = `<span class="badge badge-warning" style="background:#FFF3E0; color:#EF6C00; border:1px solid #FFCC80; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem;">Unverified</span>`;
      }

      let actionButtons = "";
      actionButtons += `<button class="btn btn-secondary" onclick="viewCustomer(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; margin-right: 0.25rem;">View</button>`;
      
      if (!c.is_deleted) {
        if (c.is_verified) {
          actionButtons += `<button class="btn btn-secondary" onclick="unverifyCustomer(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; margin-right: 0.25rem; background:#FFF3E0; color:#EF6C00; border:1px solid #FFCC80;">Unverify</button>`;
        } else {
          actionButtons += `<button class="btn btn-secondary" onclick="verifyCustomer(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; margin-right: 0.25rem; background:#E8F5E9; color:#2E7D32; border:1px solid #A5D6A7;">Verify</button>`;
          actionButtons += `<button class="btn btn-secondary" onclick="resendVerification(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; margin-right: 0.25rem;">Resend</button>`;
        }
        actionButtons += `<button class="btn btn-danger" onclick="deleteCustomer(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; background:#FFEBEE; color:#D32F2F; border:1px solid #EF9A9A;">Delete</button>`;
      } else {
        actionButtons += `<button class="btn btn-secondary" onclick="restoreCustomer(${c.id})" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; background:#E8F5E9; color:#2E7D32; border:1px solid #A5D6A7;">Restore</button>`;
      }

      tbody.innerHTML += `
        <tr data-id="${c.id}">
          <td style="text-align: center;"><input type="checkbox" class="customer-checkbox" data-id="${c.id}" onclick="updateSelectAllState()" style="cursor:pointer; width:15px; height:15px;"></td>
          <td style="font-family: monospace; font-size: 0.82rem;">C-${c.id}</td>
          <td>
            <div style="font-weight: 600; color: var(--forest-green);">${c.name}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${c.email}</div>
          </td>
          <td style="font-size: 0.82rem;">${c.phone || '-'}</td>
          <td>${statusBadge}</td>
          <td style="text-align: center; font-weight: 500;">${totalOrders}</td>
          <td style="font-weight: 600;">₹${totalSpend.toFixed(0)}</td>
          <td style="font-size: 0.82rem; color: var(--text-muted);">${joinedDate}</td>
          <td>
            <div style="display:flex; flex-wrap:nowrap;">
              ${actionButtons}
            </div>
          </td>
        </tr>
      `;
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color: var(--text-muted); padding: 1.5rem;">No customers found matching the search/filter criteria.</td></tr>`;
  }
}

window.viewCustomer = async function(id) {
  const result = await adminFetch(`/api/v1/customers/${id}`);
  if (!result || result.status !== "success" || !result.data) {
    showToast("❌ Failed to fetch customer details.");
    return;
  }
  const c = result.data;
  document.getElementById("cd-id").textContent = `C-${c.id}`;
  document.getElementById("cd-name").textContent = c.name;
  document.getElementById("cd-email").textContent = c.email;
  document.getElementById("cd-phone").textContent = c.phone || '–';
  document.getElementById("cd-provider").textContent = (c.auth_provider || 'email').toUpperCase();
  document.getElementById("cd-verified").textContent = c.is_verified ? 'Yes' : 'No';
  document.getElementById("cd-deleted").textContent = c.is_deleted ? 'Yes' : 'No';
  document.getElementById("cd-joined").textContent = new Date(c.created_at).toLocaleString('en-IN');
  document.getElementById("cd-lastlogin").textContent = c.last_login_at ? new Date(c.last_login_at).toLocaleString('en-IN') : 'Never';
  document.getElementById("cd-orders").textContent = c.total_orders || 0;
  document.getElementById("cd-revenue").textContent = `₹${parseFloat(c.total_spend || 0).toFixed(0)}`;
  document.getElementById("cd-address").textContent = c.address || 'No default address set';
  document.getElementById("cd-state").textContent = c.state || '–';

  openModal("modal-customer-detail");
};

window.verifyCustomer = async function(id) {
  const result = await adminFetch(`/api/v1/customers/${id}/verify`, { method: "PUT" });
  if (result && result.status === "success") {
    showToast("✅ Customer verified successfully!");
    loadCustomers();
  }
};

window.unverifyCustomer = async function(id) {
  const result = await adminFetch(`/api/v1/customers/${id}/unverify`, { method: "PUT" });
  if (result && result.status === "success") {
    showToast("⚠️ Customer marked as unverified.");
    loadCustomers();
  }
};

window.resendVerification = async function(id) {
  const result = await adminFetch(`/api/v1/customers/${id}/resend-verification`, { method: "POST" });
  if (result && result.status === "success") {
    showToast("✉️ Verification email resent successfully!");
  }
};

window.deleteCustomer = async function(id) {
  if (confirm("Are you sure you want to delete this customer?")) {
    const result = await adminFetch(`/api/v1/customers/${id}`, { method: "DELETE" });
    if (result && result.status === "success") {
      showToast("🗑️ Customer deleted successfully.");
      loadCustomers();
    }
  }
};

window.restoreCustomer = async function(id) {
  const result = await adminFetch(`/api/v1/customers/${id}/restore`, { method: "PUT" });
  if (result && result.status === "success") {
    showToast("🔄 Customer restored successfully.");
    loadCustomers();
  }
};

window.toggleSelectAllCustomers = function(master) {
  const checkboxes = document.querySelectorAll(".customer-checkbox");
  checkboxes.forEach(cb => {
    cb.checked = master.checked;
  });
};

window.updateSelectAllState = function() {
  const master = document.getElementById("cm-select-all");
  const checkboxes = document.querySelectorAll(".customer-checkbox");
  const checked = document.querySelectorAll(".customer-checkbox:checked");
  
  if (master) {
    master.checked = checkboxes.length > 0 && checkboxes.length === checked.length;
  }
};

function getSelectedCustomerIds() {
  const checked = document.querySelectorAll(".customer-checkbox:checked");
  const ids = Array.from(checked).map(cb => cb.dataset.id);
  return ids;
}

window.bulkVerify = async function() {
  const ids = getSelectedCustomerIds();
  if (ids.length === 0) {
    showToast("⚠️ No customers selected.");
    return;
  }
  if (confirm(`Are you sure you want to verify the ${ids.length} selected customer(s)?`)) {
    showToast(`⏳ Verifying ${ids.length} customer(s)...`);
    try {
      await Promise.all(ids.map(id => adminFetch(`/api/v1/customers/${id}/verify`, { method: "PUT" })));
      showToast("✅ Selected customers verified successfully!");
      loadCustomers();
    } catch (err) {
      showToast("❌ Failed to verify some customers.");
    }
  }
};

window.bulkUnverify = async function() {
  const ids = getSelectedCustomerIds();
  if (ids.length === 0) {
    showToast("⚠️ No customers selected.");
    return;
  }
  if (confirm(`Are you sure you want to mark the ${ids.length} selected customer(s) as unverified?`)) {
    showToast(`⏳ Unverifying ${ids.length} customer(s)...`);
    try {
      await Promise.all(ids.map(id => adminFetch(`/api/v1/customers/${id}/unverify`, { method: "PUT" })));
      showToast("⚠️ Selected customers marked as unverified.");
      loadCustomers();
    } catch (err) {
      showToast("❌ Failed to unverify some customers.");
    }
  }
};

window.bulkResend = async function() {
  const ids = getSelectedCustomerIds();
  if (ids.length === 0) {
    showToast("⚠️ No customers selected.");
    return;
  }
  if (confirm(`Are you sure you want to resend verification email to the ${ids.length} selected customer(s)?`)) {
    showToast(`✉️ Resending verification emails...`);
    try {
      await Promise.all(ids.map(id => adminFetch(`/api/v1/customers/${id}/resend-verification`, { method: "POST" })));
      showToast("✉️ Verification emails resent successfully!");
    } catch (err) {
      showToast("❌ Failed to resend some verification emails.");
    }
  }
};

window.bulkDelete = async function() {
  const ids = getSelectedCustomerIds();
  if (ids.length === 0) {
    showToast("⚠️ No customers selected.");
    return;
  }
  if (confirm(`Are you sure you want to delete the ${ids.length} selected customer(s)?`)) {
    showToast(`🗑️ Deleting ${ids.length} customer(s)...`);
    try {
      await Promise.all(ids.map(id => adminFetch(`/api/v1/customers/${id}`, { method: "DELETE" })));
      showToast("🗑️ Selected customers deleted successfully.");
      loadCustomers();
    } catch (err) {
      showToast("❌ Failed to delete some customers.");
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. BUSINESS INTELLIGENCE SUITE
// ─────────────────────────────────────────────────────────────────────────────

// Chart instance registry — prevents duplicate renders on reload
const biCharts = {};

function destroyChart(key) {
  if (biCharts[key]) {
    biCharts[key].destroy();
    delete biCharts[key];
  }
}

const CHART_PALETTE = ['#1E6B54','#D4AF37','#2E7D32','#EF6C00','#3949AB','#00838F','#6D4C41','#AD1457'];

async function loadReports() {
  // Fire all 6 BI endpoints in parallel
  const [finRes, prodRes, custRes, healthRes, forecastRes, recsRes, segmentsRes, projRes] = await Promise.all([
    adminFetch("/api/v1/admin/bi/financial"),
    adminFetch("/api/v1/admin/bi/products"),
    adminFetch("/api/v1/admin/bi/customers"),
    adminFetch("/api/v1/admin/bi/health"),
    adminFetch("/api/v1/admin/bi/revenue-forecast"),
    adminFetch("/api/v1/admin/bi/recommendations"),
    adminFetch("/api/v1/admin/bi/customer-segments"),
    adminFetch("/api/v1/admin/bi/inventory-projections"),
  ]);

  // ── FINANCIAL HEALTH ────────────────────────────────────────────────────────
  if (finRes && finRes.status === "success") {
    const r = finRes.data.revenue;
    const p = finRes.data.profitability;
    const fmt = v => `₹${parseFloat(v||0).toLocaleString('en-IN')}`;
    document.getElementById("bi-rev-today").textContent    = fmt(r.today);
    document.getElementById("bi-rev-weekly").textContent   = fmt(r.weekly);
    document.getElementById("bi-rev-monthly").textContent  = fmt(r.monthly);
    document.getElementById("bi-rev-quarterly").textContent= fmt(r.quarterly);
    document.getElementById("bi-rev-annual").textContent   = fmt(r.annual);
    document.getElementById("bi-rev-lifetime").textContent = fmt(r.lifetime);
    document.getElementById("bi-gross-monthly").textContent= fmt(p.grossProfitMonthly);
    document.getElementById("bi-margin-monthly").textContent = `${parseFloat(p.profitMarginMonthly||0).toFixed(1)}%`;
    document.getElementById("bi-gross-lifetime").textContent = fmt(p.grossProfitLifetime);
    document.getElementById("bi-net-lifetime").textContent   = fmt(p.netProfitLifetime);
  }

  // ── BUSINESS HEALTH GAUGE ──────────────────────────────────────────────────
  if (healthRes && healthRes.status === "success") {
    const h = healthRes.data;
    const scoreEl = document.getElementById("health-score-val");
    const statusEl = document.getElementById("health-score-status");
    scoreEl.textContent = h.score;
    statusEl.textContent = h.status;
    scoreEl.className = "gauge-score " + h.status.toLowerCase();
    document.getElementById("hc-margin").textContent    = `${h.components.margin_percent}%`;
    document.getElementById("hc-stock").textContent     = `${h.components.stock_health_percent}%`;
    document.getElementById("hc-retention").textContent = `${h.components.retention_rate_percent}%`;
    document.getElementById("hc-cancel").textContent    = `${h.components.cancellation_rate_percent}%`;
  }

  // ── PRODUCT VELOCITY ────────────────────────────────────────────────────────
  if (prodRes && prodRes.status === "success") {
    const d = prodRes.data;
    document.getElementById("bi-fast-movers").textContent = d.fastMovers.length;
    document.getElementById("bi-slow-movers").textContent = d.slowMovers.length;
    document.getElementById("bi-dead-stock").textContent  = d.deadStock.length;
    document.getElementById("bi-best-count").textContent  = d.bestSellers.length;

    // Bar chart — Sales velocity by product
    const sorted = [...d.all].sort((a,b) => b.sales_30d - a.sales_30d).slice(0,10);
    destroyChart("velocity");
    const vCtx = document.getElementById("chart-velocity").getContext("2d");
    biCharts["velocity"] = new Chart(vCtx, {
      type: "bar",
      data: {
        labels: sorted.map(p => p.name.length > 20 ? p.name.substring(0,18)+"…" : p.name),
        datasets: [{
          label: "Units Sold (30 Days)",
          data: sorted.map(p => p.sales_30d),
          backgroundColor: sorted.map((p,i) => CHART_PALETTE[i % CHART_PALETTE.length] + "CC"),
          borderColor: sorted.map((p,i) => CHART_PALETTE[i % CHART_PALETTE.length]),
          borderWidth: 1.5,
          borderRadius: 5,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: "#E5DEC922" } },
          x: { grid: { display: false }, ticks: { font: { size: 11 } } }
        }
      }
    });

    // Bar chart — Category revenue vs profit
    destroyChart("category");
    const cCtx = document.getElementById("chart-category").getContext("2d");
    biCharts["category"] = new Chart(cCtx, {
      type: "bar",
      data: {
        labels: d.categories.map(c => c.category || "Other"),
        datasets: [
          {
            label: "Revenue", data: d.categories.map(c => c.revenue),
            backgroundColor: "#1E6B5488", borderColor: "#1E6B54", borderWidth: 1.5, borderRadius: 4,
          },
          {
            label: "Gross Profit", data: d.categories.map(c => c.profit),
            backgroundColor: "#D4AF3788", borderColor: "#D4AF37", borderWidth: 1.5, borderRadius: 4,
          }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "top" } },
        scales: {
          y: { beginAtZero: true, ticks: { callback: v => "₹"+v.toLocaleString("en-IN") } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // ── CUSTOMER ANALYTICS ─────────────────────────────────────────────────────
  if (custRes && custRes.status === "success") {
    const c = custRes.data;
    document.getElementById("bi-aov").textContent    = `₹${parseFloat(c.aov||0).toLocaleString('en-IN')}`;
    document.getElementById("bi-ltv").textContent    = `₹${parseFloat(c.ltv||0).toLocaleString('en-IN')}`;
    document.getElementById("bi-freq").textContent   = `${parseFloat(c.purchaseFrequency||0).toFixed(1)}×`;
    document.getElementById("bi-repeat").textContent = `${parseFloat(c.repeatPurchaseRate||0).toFixed(1)}%`;
    document.getElementById("bi-vips").textContent   = c.vips.length;
    document.getElementById("bi-churn").textContent  = c.churnRisk.length;

    // VIP Table
    const vipTbody = document.querySelector("#bi-vip-table tbody");
    vipTbody.innerHTML = c.vips.length ? c.vips.map(v => `
      <tr>
        <td style="font-weight:600; color:var(--forest-green);">${v.name}</td>
        <td style="font-size:0.85rem;">${v.email}</td>
        <td style="font-weight:700; color:var(--soft-gold-dark);">₹${parseFloat(v.lifetime_spent||0).toLocaleString('en-IN')}</td>
      </tr>`).join("") :
      `<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">No VIP customers yet</td></tr>`;
  }

  // ── CUSTOMER SEGMENTS DOUGHNUT ─────────────────────────────────────────────
  if (segmentsRes && segmentsRes.status === "success" && segmentsRes.data.length > 0) {
    destroyChart("segments");
    const sCtx = document.getElementById("chart-segments").getContext("2d");
    biCharts["segments"] = new Chart(sCtx, {
      type: "doughnut",
      data: {
        labels: segmentsRes.data.map(s => s.segment_name),
        datasets: [{
          data: segmentsRes.data.map(s => parseInt(s.customer_count)),
          backgroundColor: CHART_PALETTE.slice(0, segmentsRes.data.length),
          borderWidth: 2, borderColor: "#fff"
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { font: { size: 11 } } } },
        cutout: "65%"
      }
    });
  }

  // ── REVENUE FORECAST ───────────────────────────────────────────────────────
  if (forecastRes && forecastRes.status === "success") {
    const f = forecastRes.data;
    document.getElementById("bi-forecast-rev").textContent  = `₹${parseFloat(f.forecastedRevenue||0).toLocaleString('en-IN')}`;
    document.getElementById("bi-forecast-conf").textContent = `${parseFloat(f.confidenceLevel||0).toFixed(1)}%`;
    document.getElementById("bi-forecast-model").textContent= f.modelName || "–";
    document.getElementById("bi-forecast-date").textContent = `Target: ${f.forecastDate}`;
    document.getElementById("bi-forecast-notes").textContent= f.notes || "–";
  }

  // ── INVENTORY PROJECTIONS TABLE ────────────────────────────────────────────
  if (projRes && projRes.status === "success") {
    const tbody = document.querySelector("#bi-projections-table tbody");
    tbody.innerHTML = projRes.data.map(p => {
      const urgent = p.days_remaining < 15;
      const color  = urgent ? "var(--danger-color)" : p.days_remaining < 30 ? "var(--warning-color)" : "var(--text-dark)";
      return `<tr>
        <td style="font-family:monospace; font-size:0.82rem;">${p.sku}</td>
        <td style="font-weight:600;">${p.name}</td>
        <td>${p.stock}</td>
        <td>${p.avg_daily_sales}/day</td>
        <td style="font-weight:700; color:${color};">${p.days_remaining === 999 ? "∞" : p.days_remaining}</td>
        <td style="font-size:0.82rem;">${p.runout_date}</td>
        <td style="font-size:0.82rem;">${p.restock_date}</td>
        <td style="font-weight:600; color:var(--forest-green);">+${p.recommended_restock_qty}</td>
      </tr>`;
    }).join("") || `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No products found</td></tr>`;
  }

  // ── DECISION RECOMMENDATIONS ───────────────────────────────────────────────
  if (recsRes && recsRes.status === "success") {
    const container = document.getElementById("bi-recommendations-container");
    const typeClassMap = { "Restock": "restock", "Clearance Sale": "clearance", "Price Reduction": "price", "Price Increase": "price" };
    const badgeClassMap = { "Restock": "type-restock", "Clearance Sale": "type-clearance", "Price Reduction": "type-price", "Price Increase": "type-increase" };

    container.innerHTML = recsRes.data.map(rec => {
      const tc = typeClassMap[rec.actionType] || "";
      const bc = badgeClassMap[rec.actionType] || "type-increase";
      return `<div class="rec-card ${tc}">
        <h4>💡 ${rec.recommendation}</h4>
        <p>${rec.reason}</p>
        <p class="impact">📈 ${rec.expectedImpact}</p>
        <div class="badges">
          <span class="rec-badge ${bc}">${rec.actionType}</span>
          <span class="rec-badge conf">Confidence: ${rec.confidence}</span>
          ${rec.sku !== "N/A" ? `<span class="rec-badge conf">SKU: ${rec.sku}</span>` : ""}
        </div>
      </div>`;
    }).join("") || `<p style="color:var(--text-muted);">No recommendations at this time.</p>`;
  }
}

// BI Sub-tab switcher
window.switchBiTab = function(tabId) {
  document.querySelectorAll(".bi-tab-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".bi-panel").forEach(p => p.classList.remove("active"));
  const btn = document.getElementById(`bi-tab-${tabId}`);
  const panel = document.getElementById(`bi-panel-${tabId}`);
  if (btn) btn.classList.add("active");
  if (panel) panel.classList.add("active");
};

// ─────────────────────────────────────────────────────────────────────────────
// 7. SYSTEM SETTINGS
// ─────────────────────────────────────────────────────────────────────────────
window.uploadedAssets = {};

window.previewUpload = function(input, imgId) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = document.getElementById(imgId);
      const wrap = document.getElementById(imgId + '-wrap');
      if (img && wrap) {
        img.src = e.target.result;
        wrap.style.display = 'flex';
      }
      
      const assetKeyMap = {
        'set-logo-upload': 'logo_base64',
        'set-favicon-upload': 'favicon_base64',
        'set-header-logo-upload': 'header_logo_base64',
        'set-footer-logo-upload': 'footer_logo_base64'
      };
      const key = assetKeyMap[input.id];
      if (key) {
        window.uploadedAssets[key] = e.target.result;
      }
    };
    reader.readAsDataURL(input.files[0]);
  }
};

async function loadSettings() {
  const result = await adminFetch("/api/v1/admin/settings");
  if (!result || result.status !== "success") return;

  const cfg = result.data;
  document.getElementById("set-company-name").value = cfg.company_name || "";
  document.getElementById("set-company-email").value = cfg.company_email || "";
  document.getElementById("set-company-phone").value = cfg.company_phone || "";
  document.getElementById("set-smtp-host").value = cfg.smtp_host || "";
  document.getElementById("set-smtp-port").value = cfg.smtp_port || "";
  document.getElementById("set-smtp-user").value = cfg.smtp_user || "";
  document.getElementById("set-smtp-pass").value = cfg.smtp_pass || "";
  document.getElementById("set-smtp-from").value = cfg.smtp_from || "";
  document.getElementById("set-razorpay-key").value = cfg.razorpay_key_id || "";
  document.getElementById("set-razorpay-secret").value = cfg.razorpay_key_secret || "";

  // Auth Toggles & Credentials
  document.getElementById("set-email-verification").checked = cfg.email_verification_enabled !== 'false';
  document.getElementById("set-google-login").checked = cfg.google_login_enabled === 'true';
  document.getElementById("set-google-client-id").value = cfg.google_client_id || "";
  document.getElementById("set-google-client-secret").value = cfg.google_client_secret || "";
  document.getElementById("set-facebook-login").checked = cfg.facebook_login_enabled === 'true';
  document.getElementById("set-facebook-app-id").value = cfg.facebook_app_id || "";
  document.getElementById("set-facebook-app-secret").value = cfg.facebook_app_secret || "";

  // Branding asset paths
  document.getElementById("curr-logo-path").textContent = cfg.logo_url || "assets/logo.png";
  document.getElementById("curr-favicon-path").textContent = cfg.favicon_url || "velra-logo.png";
  document.getElementById("curr-header-logo-path").textContent = cfg.header_logo_url || "assets/logo.png";
  document.getElementById("curr-footer-logo-path").textContent = cfg.footer_logo_url || "assets/logo.png";

  // Reset file inputs & hide previews
  document.getElementById("set-logo-upload").value = "";
  document.getElementById("set-favicon-upload").value = "";
  document.getElementById("set-header-logo-upload").value = "";
  document.getElementById("set-footer-logo-upload").value = "";
  
  document.getElementById("prev-logo-wrap").style.display = "none";
  document.getElementById("prev-favicon-wrap").style.display = "none";
  document.getElementById("prev-header-logo-wrap").style.display = "none";
  document.getElementById("prev-footer-logo-wrap").style.display = "none";
  
  window.uploadedAssets = {};
}

window.saveSystemSettings = async function() {
  const payload = {
    company_name: document.getElementById("set-company-name").value,
    company_email: document.getElementById("set-company-email").value,
    company_phone: document.getElementById("set-company-phone").value,
    smtp_host: document.getElementById("set-smtp-host").value,
    smtp_port: document.getElementById("set-smtp-port").value,
    smtp_user: document.getElementById("set-smtp-user").value,
    smtp_pass: document.getElementById("set-smtp-pass").value,
    smtp_from: document.getElementById("set-smtp-from").value,
    razorpay_key_id: document.getElementById("set-razorpay-key").value,
    razorpay_key_secret: document.getElementById("set-razorpay-secret").value,

    // Auth settings
    email_verification_enabled: document.getElementById("set-email-verification").checked ? "true" : "false",
    google_login_enabled: document.getElementById("set-google-login").checked ? "true" : "false",
    google_client_id: document.getElementById("set-google-client-id").value,
    google_client_secret: document.getElementById("set-google-client-secret").value,
    facebook_login_enabled: document.getElementById("set-facebook-login").checked ? "true" : "false",
    facebook_app_id: document.getElementById("set-facebook-app-id").value,
    facebook_app_secret: document.getElementById("set-facebook-app-secret").value,

    // Base64 uploads
    ...window.uploadedAssets
  };

  const result = await adminFetch("/api/v1/admin/settings", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (result && result.status === "success") {
    showToast("🌿 Configurations updated successfully!");
    loadSettings();
  }
};

window.testSmtpConnection = async function() {
  showToast("⏳ Testing SMTP connection...");
  const result = await adminFetch("/api/v1/admin/settings/smtp-test", { method: "POST" });
  if (result) {
    if (result.status === "success") {
      showToast("✅ SMTP connection verified successfully!");
    } else {
      showToast(`❌ SMTP test failed: ${result.message}`);
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// TOAST NOTIFICATIONS HELPER
// ─────────────────────────────────────────────────────────────────────────────
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "slideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
