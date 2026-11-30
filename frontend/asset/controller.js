/* =====================================================
   AUTH GUARD (FORCE COOKIE CHECK)
===================================================== */
(async function authGuard() {
  try {
    // console.log("Checking auth status...");
    const response = await fetch(`${window.API_BASE_URL}/auth/me`, {
      credentials: "include",
    });
    if (!response.ok) {
      // 401 means the cookie is gone. Kick them out.
      localStorage.removeItem("berekah_staff");
      window.location.replace("login.html");
      return;
    }

    // console.log("Auth response status:", response.status);
    const data = await response.json();
    // console.log("Auth response data:", data);

    if (response.ok && data.success) {
      const staff = data.staff;
      localStorage.setItem("berekah_staff", JSON.stringify(staff));

      const set = (id, text) => {
        const elem = document.getElementById(id);
        if (elem) elem.textContent = text;
      };
      set("staffName", staff.name);
      set("staffRole", staff.role);
      set("welcomeName", (staff.name || "Admin").split(" ")[0]);
      set("topbarStaffName", staff.name);
      set("topbarStaffRole", staff.role);
      set("userDropdownName", staff.name);

      applyRoleBasedUI(staff);
    } else {
      console.warn("Auth failed, redirecting to login.");
      localStorage.removeItem("berekah_staff");
      window.location.replace("login.html");
    }
  } catch (err) {
    console.error("Auth network error:", err);
  }
})();

/* =====================================================
   ROLE-BASED ACCESS CONTROL (UI HIDING)
===================================================== */
function applyRoleBasedUI() {
  const staff = JSON.parse(localStorage.getItem("berekah_staff"));
  if (!staff) return;
  const role = staff.role;

  document.querySelectorAll(".nav-link").forEach((link) => {
    const page = link.dataset.page;
    let hide = false;

    if (role === "CHIEF" && !["food", "orders"].includes(page)) hide = true;
    if (
      role === "RECEPTIONIST" &&
      ![
        "dashboard",
        "orders",
        "rooms",
        "bookings",
        "venues",
        "venue-bookings",
        "customers",
        "messages",
      ].includes(page)
    )
      hide = true;
    if (hide) link.style.display = "none";
  });

  if (role === "CHIEF") {
    document.querySelector('.nav-link[data-page="orders"]')?.click();
  }
}

/* =====================================================
   GLOBAL CONFIRMATION DIALOG
===================================================== */
window.showConfirm = function (title, message, iconType = "warning") {
  return new Promise((resolve) => {
    const modal = document.getElementById("confirmModal");
    const titleEl = document.getElementById("confirmTitle");
    const msgEl = document.getElementById("confirmMessage");
    const iconEl = document.getElementById("confirmIcon");
    const okBtn = document.getElementById("confirmOkBtn");
    const cancelBtn = document.getElementById("confirmCancelBtn");
    const backdrop = document.getElementById("confirmBackdrop");

    // Set content
    titleEl.textContent = title;
    msgEl.textContent = message;

    // Set icon color based on type
    if (iconType === "danger") {
      iconEl.className = "bi bi-trash";
      iconEl.parentElement.style.color = "#ff6b6b";
      okBtn.style.backgroundColor = "#ff6b6b";
      okBtn.style.borderColor = "#ff6b6b";
      okBtn.style.color = "#fff";
    } else {
      iconEl.className = "bi bi-exclamation-triangle";
      iconEl.parentElement.style.color = "var(--controller-accent)";
      okBtn.style.backgroundColor = "var(--controller-accent)";
      okBtn.style.borderColor = "var(--controller-accent)";
      okBtn.style.color = "#111";
    }

    // Show modal
    modal.classList.add("active");

    // Cleanup function
    const cleanup = () => {
      modal.classList.remove("active");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      backdrop.removeEventListener("click", onCancel);
    };

    const onOk = () => {
      cleanup();
      resolve(true);
    };
    const onCancel = () => {
      cleanup();
      resolve(false);
    };

    // Attach listeners
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    backdrop.addEventListener("click", onCancel);
  });
};

/* =====================================================
   TOPBAR NOTIFICATIONS & PROFILE
===================================================== */
const notificationBtn = document.getElementById("notificationBtn");
const notificationDropdown = document.getElementById("notificationDropdown");
const notificationCount = document.getElementById("notificationCount");
const notificationList = document.getElementById("notificationList");

const userProfileBtn = document.getElementById("userProfileBtn");
const userDropdown = document.getElementById("userDropdown");
const dropdownLogoutBtn = document.getElementById("dropdownLogoutBtn");

// 1. Toggle Notifications Dropdown
notificationBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  userDropdown?.classList.remove("active");
  notificationDropdown?.classList.toggle("active");
});

// 2. Toggle User Dropdown
userProfileBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  notificationDropdown?.classList.remove("active");
  userDropdown?.classList.toggle("active");
});

// 3. Close dropdowns when clicking outside
document.addEventListener("click", () => {
  notificationDropdown?.classList.remove("active");
  userDropdown?.classList.remove("active");
});

// 4. Wire Dropdown Logout
dropdownLogoutBtn?.addEventListener("click", () => {
  document.getElementById("logoutBtn")?.click(); // Trigger the main logout logic
});

// 5. Fetch Notification Count
async function loadNotifications() {
  try {
    const response = await fetch(
      `${window.API_BASE_URL}/dashboard/notifications`,
      {
        credentials: "include",
      },
    );
    const data = await response.json();

    if (data.success) {
      if (data.count > 0) {
        notificationCount.textContent = data.count;
        notificationCount.style.display = "flex";

        // Build the dropdown list dynamically
        let html = "";
        data.details.forEach((item) => {
          let targetPage = "";
          let icon = "bi-bell";

          if (item.type === "message") {
            targetPage = "messages";
            icon = "bi-envelope";
          }
          if (item.type === "order") {
            targetPage = "orders";
            icon = "bi-cart";
          }
          if (item.type === "room") {
            targetPage = "bookings";
            icon = "bi-door-open";
          }
          if (item.type === "venue") {
            targetPage = "venue-bookings";
            icon = "bi-building";
          }

          html += `
            <div class="dropdown-item" onclick="document.querySelector('[data-page=\\'${targetPage}\\']').click(); document.getElementById('notificationDropdown').classList.remove('active');">
              <i class="bi ${icon}"></i>
              You have <strong>${item.count}</strong> ${item.label}.
            </div>
          `;
        });

        notificationList.innerHTML = html;
      } else {
        notificationCount.style.display = "none";
        notificationList.innerHTML = `<div class="dropdown-item">No new notifications</div>`;
      }
    }
  } catch (error) {
    console.error("Failed to load notifications");
  }
}

/* =====================================================
   SIDEBAR + NAV
===================================================== */
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const menuToggle = document.getElementById("menuToggle");
const sidebarClose = document.getElementById("sidebarClose");
const logoutBtn = document.getElementById("logoutBtn");
const pageTitle = document.getElementById("pageTitle");
const currentDate = document.getElementById("currentDate");

const ordersPage = document.getElementById("ordersPage");
const roomsPage = document.getElementById("roomsPage");
const bookingsPage = document.getElementById("bookingsPage");
const venuesPage = document.getElementById("venuesPage");
const venueBookingsPage = document.getElementById("venueBookingsPage");
const customersPage = document.getElementById("customersPage");
const staffPage = document.getElementById("staffPage");
const reportsPage = document.getElementById("reportsPage");
const settingsPage = document.getElementById("settingsPage");
const foodMenuPage = document.getElementById("foodMenuPage");
const messagesPage = document.getElementById("messagesPage");

const dashboardContent = document.querySelector(".dashboard-content");
const navLinks = document.querySelectorAll(".nav-link");

function openSidebar() {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
  document.body.style.overflow = "";
}

if (menuToggle) menuToggle.addEventListener("click", openSidebar);
if (sidebarClose) sidebarClose.addEventListener("click", closeSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeSidebar);

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");

    const page = link.dataset.page;

    const titles = {
      dashboard: "Dashboard",
      food: "Food & Menu",
      orders: "Orders",
      rooms: "Rooms",
      bookings: "Bookings",
      venues: "Venues & Events",
      "venue-bookings": "Venue Bookings",
      customers: "Customers",
      staff: "Staff & Users",
      reports: "Reports",
      settings: "Settings",
      messages: "Messages",
    };

    pageTitle.textContent = titles[page] || "Dashboard";

    if (dashboardContent) {
      dashboardContent.style.display = page === "dashboard" ? "block" : "none";
      if (page === "dashboard") loadDashboard();
    }
    if (foodMenuPage) {
      foodMenuPage.style.display = page === "food" ? "block" : "none";
      if (page === "food") loadFoods();
    }
    if (ordersPage) {
      ordersPage.style.display = page === "orders" ? "block" : "none";
      if (page === "orders") loadOrders();
    }
    if (roomsPage) {
      roomsPage.style.display = page === "rooms" ? "block" : "none";
      if (page === "rooms") loadRooms();
    }
    if (bookingsPage) {
      bookingsPage.style.display = page === "bookings" ? "block" : "none";
      if (page === "bookings") loadBookings();
    }
    if (venuesPage) {
      venuesPage.style.display = page === "venues" ? "block" : "none";
      if (page === "venues") loadVenues();
    }
    if (venueBookingsPage) {
      venueBookingsPage.style.display =
        page === "venue-bookings" ? "block" : "none";
      if (page === "venue-bookings") loadVenueBookings();
    }
    if (customersPage) {
      customersPage.style.display = page === "customers" ? "block" : "none";
      if (page === "customers") loadCustomer();
    }
    if (staffPage) {
      staffPage.style.display = page === "staff" ? "block" : "none";
      if (page === "staff") loadStaff();
    }
    if (reportsPage) {
      reportsPage.style.display = page === "reports" ? "block" : "none";
      if (page === "reports") loadReport();
    }
    if (settingsPage) {
      settingsPage.style.display = page === "settings" ? "block" : "none";
      if (page === "settings") loadSettings();
    }
    if (messagesPage) {
      messagesPage.style.display = page === "messages" ? "block" : "none";
      if (page === "messages") loadMessages();
    }

    if (window.innerWidth <= 800) closeSidebar();
  });
});

/* =====================================================
   DATE
===================================================== */
function updateDate() {
  currentDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
updateDate();

/* =====================================================
   LOGOUT
===================================================== */

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    const confirmed = await window.showConfirm(
      "Logging Out",
      "Are you sure you want to log out?",
      "warning",
    );
    if (confirmed) {
      try {
        // ✅ Tell backend to clear the cookie
        const response = await fetch(`${window.API_BASE_URL}/auth/logout`, {
          method: "POST",
          credentials: "include",
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Logout failed.");
        }
        localStorage.removeItem("berekah_staff");
        window.location.replace("login.html");
      } catch (err) {
        console.error("Failed to clear cookie", err);
      }
    }
  });
}

/* =====================================================
   MODULE: GENERIC MODALS
   One setup function used by every modal in the admin.
===================================================== */

function setupModal({ modalId, backdropId, openIds = [], closeIds = [] }) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  const open = () => modal.classList.add("active");
  const close = () => modal.classList.remove("active");

  openIds.forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", open);
  });

  closeIds.forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", close);
  });

  if (backdropId) {
    const backdrop = document.getElementById(backdropId);
    if (backdrop) backdrop.addEventListener("click", close);
  }

  // Press Escape → close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      close();
    }
  });

  // Return open/close so callers can trigger them programmatically
  return { open, close, modal };
}

// Add Category modal
const addCategoryModalCtrl = setupModal({
  modalId: "addCategoryModal",
  backdropId: "addCategoryBackdrop",
  openIds: ["openAddCategoryBtn"],
  closeIds: ["addCategoryClose", "addCategoryCancelBtn"],
});

/* =====================================================
   MODULE: CATEGORY (create + list)
===================================================== */

async function loadCategory() {
  const select = document.getElementById("foodCategory");
  if (!select) return;
  try {
    const response = await fetch(`${window.API_BASE_URL}/categories`, {
      credentials: "include",
    });
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    select.innerHTML = '<option value="">Select category</option>';

    data.categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.slug;
      option.textContent = cat.label;
      option.dataset.categoryId = cat.id;
      select.appendChild(option);
    });
    populateCategoryFilter(data.categories);
  } catch (error) {
    console.error("loadCategories error:", error);
    window.showToast("Failed to load categories.", "error");
  }
}

const addCategoryForm = document.getElementById("addCategoryForm");
const newCategoryLabel = document.getElementById("newCategoryLabel");
const newCategorySortOrder = document.getElementById("newCategorySortOrder");

if (addCategoryForm) {
  addCategoryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const label = newCategoryLabel.value.trim();
    const sortOrder = Number(newCategorySortOrder.value) || 0;
    if (!label) {
      window.showToast("Please enter a category name.", "error");
      return;
    }

    addCategory(label, sortOrder);
  });
}

async function addCategory(label, sortOrder) {
  try {
    const response = await fetch(`${window.API_BASE_URL}/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ label, sortOrder }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      window.showToast(data.message || "Could not create category.", "error");
      return;
    }
    addCategoryForm.reset();
    newCategorySortOrder.value = 0;
    document.getElementById("addCategoryModal").classList.remove("active");
    await loadCategory();

    // Auto-select the new one
    const select = document.getElementById("foodCategory");
    if (select && data.category?.slug) {
      select.value = data.category.slug;
    }

    window.showToast("Category created.", "success");
  } catch (error) {
    console.error("createCategories error:", error);
    window.showToast("Cannot reach the server.", "error");
  }
}

/* =====================================================
   DASHBOARD MODULE
===================================================== */
const recentOrders = document.getElementById("recentOrders");
const recentBookings = document.getElementById("recentBookings");
let revenueChartInstance = null;

async function loadDashboard() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/dashboard`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      window.showToast(data.message || "Failed to load dashboard.", "error");
      return;
    }

    renderDashboard(data.data);
  } catch (error) {
    window.showToast("Network Error , try again", "error");
  }
}
function renderDashboard(datas) {
  document.getElementById("todayRevenue").textContent =
    `ETB ${datas.todayRevenue.toLocaleString()}`;
  document.getElementById("todayOrder").textContent = datas.todayOrders;
  document.getElementById("todayBooking").textContent = datas.todayRoomBookings;
  document.getElementById("todayVenue").textContent = datas.todayVenueBookings;

  document.getElementById("DBavailableRooms").textContent = datas.availableRoom;
  document.getElementById("DBoccupideRooms").textContent = datas.occupiedRoom;
  document.getElementById("DBreservedRooms").textContent = datas.reservedRoom;
  document.getElementById("DBmaintenanceRooms").textContent =
    datas.maintenanceRoom;
  document.getElementById("DBtotalRooms").textContent = datas.totalRoom;

  recentOrders.innerHTML = "";
  if (datas.recentOrder.length === 0) {
    recentOrders.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:#666;">No food orders yet</td></tr>`;
  } else {
    datas.recentOrder.forEach((re) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
    <td><strong>${re.orderNumber}</strong></td>
    <td>${re.customer.name}</td>
    <td>${re.orderType.replace("_", "-")}</td>
    <td>ETB ${Number(re.total).toLocaleString()}</td>
    <td><span class="status-badge ${re.status.toLowerCase()}-badge">${re.status}</span></td>
    `;
      recentOrders.appendChild(tr);
    });
  }
  recentBookings.innerHTML = "";
  if (datas.recentRoomBookings.length === 0) {
    recentBookings.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:#666;">No room bookings yet</td></tr>`;
  } else {
    datas.recentRoomBookings.forEach((rb) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
    <td><strong>${rb.room.roomNumber}</strong></td>
    <td>${rb.customer.name}</td>
    <td>${rb.room.roomType}</td>
    <td>ETB ${Number(rb.total).toLocaleString()}</td>
    <td><span class="status-badge ${rb.status.toLowerCase()}-badge">${rb.status}</span></td>
    `;
      recentBookings.appendChild(tr);
    });
  }
  renderRevenueChart(datas.revenueChartData);
}
function renderRevenueChart(chartData) {
  const canvas = document.getElementById("revenueChart");
  if (!canvas) return;

  if (revenueChartInstance) {
    revenueChartInstance.destroy();
  }

  revenueChartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels: Object.keys(chartData),
      datasets: [
        {
          label: "Revenue (ETB)",
          data: Object.values(chartData),
          backgroundColor: "rgba(214, 168, 95, 0.7)",
          borderColor: "rgba(214, 168, 95, 1)",
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "rgba(255,255,255,0.05)" },
          ticks: { color: "#888" },
        },
        x: { grid: { display: false }, ticks: { color: "#888" } },
      },
    },
  });
}

/* =====================================================
   QUICK ACTIONS & VIEW ALL
===================================================== */
// Wire Quick Actions to navigate to the respective pages
document.querySelectorAll(".quick-action").forEach((btn, index) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const pages = ["food", "rooms", "bookings", "staff"];
    const navLink = document.querySelector(
      `.nav-link[data-page="${pages[index]}"]`,
    );
    if (navLink) navLink.click();
  });
});

// Wire "View All" links
document.querySelectorAll(".view-all").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const panelHeader = link.closest(".panel-header");
    const title = panelHeader.querySelector("h3").textContent;

    let targetPage = "";
    if (title.includes("Room Status")) targetPage = "rooms";
    if (title.includes("Food Orders")) targetPage = "orders";
    if (title.includes("Bookings")) targetPage = "bookings";

    if (targetPage) {
      document.querySelector(`.nav-link[data-page="${targetPage}"]`)?.click();
    }
  });
});

/* =====================================================
   FOOD MANAGEMENT MODULE
===================================================== */

let foodsCache = [];
let editingFoodId = null;
let selectedFoodImageBase64 = null;

const foodForm = document.getElementById("foodForm");
const foodName = document.getElementById("foodName");
const foodCategory = document.getElementById("foodCategory");
const foodPrice = document.getElementById("foodPrice");
const foodDescription = document.getElementById("foodDescription");
const foodImage = document.getElementById("foodImage");
const foodImagePreview = document.getElementById("foodImagePreview");
const addFoodBtn = document.getElementById("addFoodBtn");
const foodTableBody = document.getElementById("foodTableBody");
const foodModal = document.getElementById("foodModal");
const foodModalTitle = document.getElementById("foodModalTitle");
const foodSaveText = document.getElementById("foodSaveText");

const totalFoodItems = document.getElementById("totalFoodItems");
const availableFoodItems = document.getElementById("availableFoodItems");
const unavailableFoodItems = document.getElementById("unavailableFoodItems");
const totalFoodCategories = document.getElementById("totalFoodCategories");

const foodCategoryFilter = document.getElementById("foodCategoryFilter");
const foodSearch = document.getElementById("foodSearch");
const foodStatusFilter = document.getElementById("foodStatusFilter");

function renderFoods(foods) {
  if (!foodTableBody) return;
  foodTableBody.innerHTML = "";

  foods.forEach((food) => {
    const tr = document.createElement("tr");
    tr.dataset.foodId = food.id;
    tr.dataset.category = food.category?.slug;
    tr.dataset.status = food.status;

    tr.innerHTML = `
      <td>
        <div class="food-info">
          <div class="food-image">
            ${
              food.image
                ? `<img src="${food.image}" alt="${food.name}">`
                : `<i class="bi bi-egg-fried"></i>`
            }
          </div>
          <div>
            <strong>${food.name}</strong>
            <small>${food.foodCode}</small>
          </div>
        </div>
      </td>
      <td>${food.category?.label || "—"}</td>
      <td>ETB ${Number(food.price).toLocaleString()}</td>
      <td>
        <span class="status-badge ${food.status === "AVAILABLE" ? "available-badge" : "unavailable-badge"}">
          <span></span>${food.status === "AVAILABLE" ? "Available" : "Unavailable"}
        </span>
      </td>
      <td>
        <div class="table-actions">
          <button class="table-action edit-food" title="Edit"><i class="bi bi-pencil"></i></button>
          <button class="table-action toggle-food" title="Change status"><i class="bi bi-arrow-repeat"></i></button>
          <button class="table-action delete-food" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      </td>
    `;

    foodTableBody.appendChild(tr);
  });
}

async function loadFoods() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/foods`, {
      credentials: "include",
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      window.showToast(data.message || "Failed to load foods.", "error");
      return;
    }

    foodsCache = data.foods;
    renderFoods(foodsCache);
    updateFoodSummery(data.foods);
  } catch (error) {
    window.showToast("Failed to load foods.", "error");
  }
}

async function updateFoodSummery(foods) {
  if (!totalFoodItems) return;

  totalFoodItems.textContent = foods.length;
  availableFoodItems.textContent = foods.filter(
    (x) => x.status === "AVAILABLE",
  ).length;
  unavailableFoodItems.textContent = foods.filter(
    (x) => x.status === "UNAVAILABLE",
  ).length;
  const categoryCount = new Set(foods.map((item) => item.categoryId)).size;
  totalFoodCategories.textContent = categoryCount;
}
async function populateCategoryFilter(categories) {
  if (!foodCategoryFilter) return;

  foodCategoryFilter.innerHTML = '<option value="all">All Categories</option>';

  categories.forEach((categ) => {
    const option = document.createElement("option");
    option.value = categ.slug;
    option.textContent = categ.label;
    foodCategoryFilter.appendChild(option);
  });
}

foodStatusFilter.addEventListener("change", applyFoodFilters);
foodCategoryFilter.addEventListener("change", applyFoodFilters);
foodSearch.addEventListener("input", applyFoodFilters);

async function applyFoodFilters() {
  const searchText = foodSearch.value.trim().toLowerCase();
  const selectedCategory = foodCategoryFilter.value;
  const selectedStatus = foodStatusFilter.value;

  const filteredFood = foodsCache.filter(
    (food) =>
      (selectedCategory === "all" ||
        food.category?.slug === selectedCategory) &&
      (selectedStatus === "all" ||
        food.status.toLowerCase() === selectedStatus) &&
      (!searchText || food.name.toLowerCase().includes(searchText)),
  );

  renderFoods(filteredFood);
}

// ---- 4. Modal Helpers ----

// Reset the modal to "Add" mode (empty)
function resetFoodModal() {
  editingFoodId = null;
  selectedFoodImageBase64 = null;
  if (foodForm) foodForm.reset();

  if (foodImagePreview) {
    foodImagePreview.innerHTML = `
      <i class="bi bi-cloud-arrow-up"></i>
      <span>Click to choose food image</span>
    `;
  }

  if (foodModalTitle) foodModalTitle.textContent = "Add Food Item";
  if (foodSaveText) foodSaveText.textContent = "Save Food Item";
}

// Open for Add
function openAddFoodModal() {
  resetFoodModal();
  loadCategory();
  if (foodModal) foodModal.classList.add("active");
}

// Open for Edit (Pre-filled)
function openEditFoodModal(food) {
  editingFoodId = food.id;
  selectedFoodImageBase64 = food.image || null;

  // Fill the inputs
  if (foodName) foodName.value = food.name;
  if (foodCategory) foodCategory.value = food.category?.slug || "";
  if (foodPrice) foodPrice.value = Number(food.price);
  if (foodDescription) foodDescription.value = food.description || "";

  // Set the Availability radio button
  const statusValue = food.status === "AVAILABLE" ? "available" : "unavailable";
  const radio = document.querySelector(
    `input[name="foodAvailability"][value="${statusValue}"]`,
  );
  if (radio) radio.checked = true;

  // Show the existing image (or placeholder)
  if (foodImagePreview) {
    if (food.image) {
      foodImagePreview.innerHTML = `<img src="${food.image}" alt="Preview">`;
    } else {
      foodImagePreview.innerHTML = `
        <i class="bi bi-cloud-arrow-up"></i>
        <span>Click to choose food image</span>
      `;
    }
  }

  // Change Titles
  if (foodModalTitle) foodModalTitle.textContent = "Edit Food Item";
  if (foodSaveText) foodSaveText.textContent = "Update Food Item";

  // Open Modal
  if (foodModal) foodModal.classList.add("active");
}

// Close Modal
function closeFoodModal() {
  if (foodModal) foodModal.classList.remove("active");
  resetFoodModal();
}

// ---- 5. Button Listeners ----

// Add button
if (addFoodBtn) {
  addFoodBtn.addEventListener("click", openAddFoodModal);
}

// Close buttons (X, Cancel, Backdrop)
document
  .getElementById("foodModalClose")
  ?.addEventListener("click", closeFoodModal);
document
  .getElementById("foodCancelBtn")
  ?.addEventListener("click", closeFoodModal);
document
  .getElementById("foodModalBackdrop")
  ?.addEventListener("click", closeFoodModal);

// Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && foodModal?.classList.contains("active")) {
    closeFoodModal();
  }
});

// Table Pencil Click (Event Delegation)
if (foodTableBody) {
  foodTableBody.addEventListener("click", (event) => {
    const editBtn = event.target.closest(".edit-food");
    if (!editBtn) return;

    const row = editBtn.closest("tr");
    const id = Number(row.dataset.foodId);

    // Find the food in our saved cache
    const food = foodsCache.find((f) => f.id === id);
    if (food) openEditFoodModal(food);
  });
}

// ---- 6. Image Upload Preview ----
if (foodImagePreview && foodImage) {
  foodImagePreview.addEventListener("click", () => foodImage.click());

  foodImage.addEventListener("change", () => {
    const file = foodImage.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      selectedFoodImageBase64 = reader.result;
      foodImagePreview.innerHTML = `<img src="${reader.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  });
}

// ---- 7. Form Submit (Handles both Add and Edit) ----
if (foodForm) {
  foodForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Read values from inputs
    const name = foodName.value.trim();
    const category = foodCategory.value;
    const price = Number(foodPrice.value);
    const description = foodDescription.value.trim();
    const availability =
      document.querySelector('input[name="foodAvailability"]:checked')?.value ||
      "available";

    if (!name || !category || !price) {
      window.showToast("Name, Category, and Price are mandatory.", "error");
      return;
    }

    const isEdit = editingFoodId !== null;

    // The backend expects different body fields for POST vs PATCH
    const body = isEdit
      ? {
          name,
          category,
          price,
          description,
          image: selectedFoodImageBase64,
          status: availability,
        }
      : {
          newFoodName: name,
          newFoodCategory: category,
          newFoodPrice: price,
          newFoodDescription: description,
          newFoodimage: selectedFoodImageBase64,
          newFoodAvailability: availability,
        };

    const url = isEdit
      ? `${window.API_BASE_URL}/foods/${editingFoodId}`
      : `${window.API_BASE_URL}/foods`;
    const method = isEdit ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (data.errors && data.errors.length > 0) {
          // Show the first error (or join them together)
          const errorMsg = data.errors.map((err) => err.message).join(" | ");
          window.showToast(errorMsg, "error");
        } else {
          window.showToast(data.message || "Failed to save food.", "error");
        }
        return;
      }

      window.showToast(isEdit ? "Food updated!" : "Food added!", "success");
      closeFoodModal();
      await loadFoods(); // Refresh the table
    } catch (error) {
      window.showToast("Network error. Try again.", "error");
    }
  });
}

// Toggle Status
if (foodTableBody) {
  foodTableBody.addEventListener("click", async (event) => {
    const foodToogle = event.target.closest(".toggle-food");
    if (!foodToogle) return;
    const row = foodToogle.closest("tr");
    const id = Number(row.dataset.foodId);

    try {
      const response = await fetch(
        `${window.API_BASE_URL}/foods/${id}/toggle`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        },
      );
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message, "error");
        return;
      }
      window.showToast(data.message || "Status Updated", "success");
      await loadFoods();
    } catch (error) {
      window.showToast("Network error. Try again.", "error");
    }
  });
}

// Soft Delete Food(Make it an available)
if (foodTableBody) {
  foodTableBody.addEventListener("click", async (event) => {
    const deletedFood = event.target.closest(".delete-food");
    if (!deletedFood) return;
    const row = deletedFood.closest("tr");
    const id = Number(row.dataset.foodId);

    const confirmed = await window.showConfirm(
      "Delete Food Item",
      "Are you sure you want to delete this food item? It will be removed from the menu.",
      "danger",
    );
    if (!confirmed) return;

    try {
      const response = await fetch(`${window.API_BASE_URL}/foods/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message, "error");
        return;
      }
      window.showToast(data.message || "Food Deleted", "success");
      await loadFoods();
    } catch (error) {
      window.showToast("Network error. Try again.", "error");
    }
  });
}

/* =====================================================
   FOOD ORDER MANAGEMENT MODULE
===================================================== */
const ordersTableBody = document.getElementById("ordersTableBody");
const newOrderStatus = document.getElementById("newOrderStatus");
const orderStatusModal = document.getElementById("orderStatusModal");
const saveOrderStatusBtn = document.getElementById("saveOrderStatusBtn");
const statusOrderNumber = document.getElementById("statusOrderNumber");

// HTML Elements for the Details Modal
const orderModal = document.getElementById("orderModal");
const detailOrderNumber = document.getElementById("detailOrderNumber");
const detailOrderTime = document.getElementById("detailOrderTime");
const detailOrderStatus = document.getElementById("detailOrderStatus");
const detailCustomerName = document.getElementById("detailCustomerName");
const detailCustomerPhone = document.getElementById("detailCustomerPhone");
const detailOrderType = document.getElementById("detailOrderType");
const detailCustomerAddress = document.getElementById("detailCustomerAddress");
const detailOrderItems = document.getElementById("detailOrderItems");
const detailPaymentMethod = document.getElementById("detailPaymentMethod");
const detailPaymentReference = document.getElementById(
  "detailPaymentReference",
);
const detailOrderTotal = document.getElementById("detailOrderTotal");

let currentOrderId = null; // Keep track of which order we are updating
let ordersCache = [];
// MODEL HELPER

// Open for change status

function openOrderStatusModal(id, orderNumber, currentStatus) {
  currentOrderId = id;
  statusOrderNumber.textContent = orderNumber;
  newOrderStatus.value = currentStatus;
  if (orderStatusModal) orderStatusModal.classList.add("active");
}

// Open Details Modal
function openOrderDetailsModal(order) {
  const orderModal = document.getElementById("orderModal");

  // Format Date
  const dateStr = new Date(order.createdAt).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Fill top section
  detailOrderNumber.textContent = order.orderNumber;
  detailOrderTime.textContent = dateStr;
  detailOrderStatus.textContent = order.status;

  // Fill Customer Info
  detailCustomerName.textContent = order.customer.name;
  detailCustomerPhone.textContent = order.customer.phone;
  detailOrderType.textContent = order.orderType.replace("_", "-").toLowerCase();

  // Address logic (Delivery vs Dine-in)
  if (order.orderType === "DELIVERY" && order.address) {
    document.getElementById("detailAddressBox").style.display = "block";
    detailCustomerAddress.textContent = order.address;
  } else if (order.orderType === "DINE_IN" && order.tableRoom) {
    document.getElementById("detailAddressBox").style.display = "block";
    detailCustomerAddress.textContent = `Table/Room: ${order.tableRoom}`;
  } else {
    document.getElementById("detailAddressBox").style.display = "none";
  }

  // Fill Items List
  const itemsContainer = document.getElementById("detailOrderItems");
  itemsContainer.innerHTML = ""; // Clear old items

  order.items.forEach((item) => {
    const itemTotal = Number(item.price) * item.quantity;
    const div = document.createElement("div");
    div.className = "order-item-row";
    div.innerHTML = `
      <div>
        <strong>${item.foodName}</strong>
        <span>${item.quantity} × ETB ${Number(item.price).toLocaleString()}</span>
      </div>
      <strong>ETB ${itemTotal.toLocaleString()}</strong>
    `;
    itemsContainer.appendChild(div);
  });

  // Fill Payment & Total
  document.getElementById("detailPaymentMethod").textContent =
    order.paymentMethod.code;
  document.getElementById("detailPaymentReference").textContent =
    order.paymentReference || "N/A";
  document.getElementById("detailOrderTotal").textContent =
    `ETB ${Number(order.total).toLocaleString()}`;

  // Open Modal
  if (orderModal) orderModal.classList.add("active");
}

// Close Details Modal
function closeOrderDetailsModal() {
  if (orderModal) orderModal.classList.remove("active");
}

// Wire the Close buttons for the Details Modal
document
  .getElementById("orderModalClose")
  ?.addEventListener("click", closeOrderDetailsModal);
document
  .getElementById("orderModalCloseBtn")
  ?.addEventListener("click", closeOrderDetailsModal);
document
  .getElementById("orderModalBackdrop")
  ?.addEventListener("click", closeOrderDetailsModal);

// Close Modal
function closeOrderStatusModal() {
  if (orderStatusModal) orderStatusModal.classList.remove("active");
  currentOrderId = null;
}

// Modal Close buttons (X, Cancel, Backdrop)
document
  .getElementById("orderStatusClose")
  ?.addEventListener("click", closeOrderStatusModal);
document
  .getElementById("orderStatusCancelBtn")
  ?.addEventListener("click", closeOrderStatusModal);
document
  .getElementById("orderStatusBackdrop")
  ?.addEventListener("click", closeOrderStatusModal);

// Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && orderStatusModal?.classList.contains("active")) {
    closeOrderStatusModal();
  }
});

async function loadOrders() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/orders`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Failed to load Orders", "error");
      return;
    }
    ordersCache = data.orders;
    renderOrders(ordersCache);
  } catch (error) {
    window.showToast("Failed to load orders", error);
  }
}
function renderOrders(orders) {
  if (orders.length === 0) {
    ordersTableBody.innerHTML = "";
    document.getElementById("orderNoResults").style.display = "block";
  } else {
    document.getElementById("orderNoResults").style.display = "none";
    if (!ordersTableBody) return;
    ordersTableBody.innerHTML = "";

    document.getElementById("totalOrders").textContent = orders.length;
    document.getElementById("pendingOrders").textContent = orders.filter(
      (o) => o.status === "PENDING",
    ).length;
    document.getElementById("preparingOrders").textContent = orders.filter(
      (o) => o.status === "PREPARING",
    ).length;
    document.getElementById("completedOrders").textContent = orders.filter(
      (o) => o.status === "COMPLETED",
    ).length;

    orders.forEach((order) => {
      const tr = document.createElement("tr");
      tr.dataset.orderId = order.id;
      tr.dataset.status = order.status;
      tr.dataset.type = order.orderType;
      tr.dataset.orderNumber = order.orderNumber;

      // Format date
      const dateStr = new Date(order.createdAt).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
      // Format Order Type (DINE_IN -> Dine-in)
      const typeDisplay = order.orderType.replace("_", "-").toLowerCase();

      // Format Badge Color
      const badgeClass = `${order.status.toLowerCase()}-badge`;

      tr.innerHTML = `
              <td>
            <div class="food-info">
              <div class="food-image">
                <i class="bi bi-receipt"></i>
              </div>
              <div>
                <strong>${order.orderNumber}</strong>
                <span>${dateStr}</span>
              </div>
            </div>
          </td>
          <td>
            <strong>${order.customer.name}</strong>
            <small>${order.customer.phone}</small>
          </td>
          <td>
            <span>${typeDisplay}</span>
          </td>
          <td>
            <strong>ETB ${Number(order.total).toLocaleString()}</strong>
          </td>
          <td>
            <span>${order.paymentMethod.code}</span>
          </td>
          <td>
            <span class="status-badge ${badgeClass}">
              <span></span>${order.status}
            </span>
          </td>

          <td>
            <div class="table-actions">
              <button
                class="table-action view-order"
                title="View Order"
              >
                <i class="bi bi-eye"></i>
              </button>

              <button
                class="table-action order-status"
                title="Change Status"
              >
                <i class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </td>`;

      ordersTableBody.appendChild(tr);
    });
  }
}

if (ordersTableBody) {
  ordersTableBody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.orderId);

    const orderNumber = row.dataset.orderNumber;
    const status = row.dataset.status;

    // Clicked Change Status
    if (event.target.closest(".order-status")) {
      openOrderStatusModal(id, orderNumber, status);
    }
    // 2. View Order (Eye icon)
    if (event.target.closest(".view-order")) {
      const order = ordersCache.find((o) => o.id === id);
      if (order) openOrderDetailsModal(order);
    }
  });
}

if (saveOrderStatusBtn) {
  saveOrderStatusBtn.addEventListener("click", async () => {
    if (!currentOrderId) return;

    const newStatus = newOrderStatus.value.toUpperCase();
    try {
      const response = await fetch(
        `${window.API_BASE_URL}/orders/${currentOrderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "Failed to update status", "error");
        return;
      }
      window.showToast("Order status updated!", "success");
      closeOrderStatusModal();
      loadNotifications();
      await loadOrders();
    } catch (error) {
      window.showToast("Network error. Try again.", error);
    }
  });
}

// Order filter and Print
const orderSearch = document.getElementById("orderSearch");
const orderTypeFilter = document.getElementById("orderTypeFilter");
const orderStatusFilter = document.getElementById("orderStatusFilter");

orderSearch.addEventListener("input", applyOrderFilters);
orderTypeFilter.addEventListener("change", applyOrderFilters);
orderStatusFilter.addEventListener("change", applyOrderFilters);

function applyOrderFilters() {
  const orderSearchValue = orderSearch.value.trim().toLowerCase();
  const orderTypeFilterValue = orderTypeFilter.value
    .replace("-", "_")
    .toUpperCase();
  const orderStatusFilterValue = orderStatusFilter.value.toUpperCase();

  const filteredOrder = ordersCache.filter(
    (o) =>
      (orderStatusFilterValue === "ALL" ||
        o.status === orderStatusFilterValue) &&
      (orderTypeFilterValue === "ALL" ||
        o.orderType === orderTypeFilterValue) &&
      (!orderSearchValue ||
        o.customer.name.toLowerCase().includes(orderSearchValue) ||
        o.customer.phone.includes(orderSearchValue) ||
        o.orderNumber.toLowerCase().includes(orderSearchValue)),
  );
  renderOrders(filteredOrder);
}
// document.getElementById("orderPrintBtn")?.addEventListener("click", () => {
//   window.print();
// });

/* =====================================================
   ROOM MANAGEMENT MODULE
===================================================== */
let roomsCache = [];
let editingRoomId = null;
let selectedRoomImageBase64 = null;

// Elements
const roomsTableBody = document.getElementById("roomsTableBody");
const addRoomBtn = document.getElementById("addRoomBtn");
const roomEditModal = document.getElementById("roomEditModal");
const roomEditForm = document.getElementById("roomEditForm");
const roomEditTitle = document.getElementById("roomEditTitle");
const roomSaveText = document.getElementById("roomSaveText");
const roomNumberGroup = document.getElementById("roomNumberGroup");
const roomQuantityGroup = document.getElementById("roomQuantityGroup");

// Modal open/close
function openRoomModal(room = null) {
  roomEditForm.reset();
  selectedRoomImageBase64 = null;

  if (room) {
    // EDIT MODE
    editingRoomId = room.id;
    roomEditTitle.textContent = "Edit Room";
    roomSaveText.textContent = "Update Room";
    roomNumberGroup.style.display = "none";
    roomQuantityGroup.style.display = "none";

    document.getElementById("editRoomName").value = room.roomName;
    document.getElementById("editRoomType").value = room.roomType;
    document.getElementById("editRoomPrice").value = Number(room.price);
    document.getElementById("editRoomGuestNumber").value = room.guestNumber;
    document.getElementById("editRoomDescription").value =
      room.description || "";

    // Set facilities checkboxes
    document.querySelectorAll('input[name="facilities"]').forEach((cb) => {
      cb.checked = room.facilities.includes(cb.value);
    });

    // Show image
    if (room.roomImage) {
      selectedRoomImageBase64 = room.roomImage;
      document.getElementById("roomImagePreview").innerHTML =
        `<img src="${room.roomImage}">`;
    } else {
      document.getElementById("roomImagePreview").innerHTML =
        `<i class="bi bi-cloud-arrow-up"></i><span>Click to choose room image</span>`;
    }
  } else {
    // ADD MODE
    editingRoomId = null;
    roomEditTitle.textContent = "Add Room";
    roomSaveText.textContent = "Save Room";
    roomNumberGroup.style.display = "block";
    roomQuantityGroup.style.display = "block";
    document.getElementById("editRoomQuantity").value = 1;
    document.getElementById("roomImagePreview").innerHTML =
      `<i class="bi bi-cloud-arrow-up"></i><span>Click to choose room image</span>`;
  }

  roomEditModal.classList.add("active");
}

function closeRoomModal() {
  roomEditModal.classList.remove("active");
  editingRoomId = null;
}

// Wire open/close
if (addRoomBtn) addRoomBtn.addEventListener("click", () => openRoomModal());
document
  .getElementById("roomEditClose")
  ?.addEventListener("click", closeRoomModal);
document
  .getElementById("roomEditCancelBtn")
  ?.addEventListener("click", closeRoomModal);
document
  .getElementById("roomEditBackdrop")
  ?.addEventListener("click", closeRoomModal);

// Image upload
const roomImageInput = document.getElementById("roomImage");
const roomImagePreview = document.getElementById("roomImagePreview");
if (roomImagePreview && roomImageInput) {
  roomImagePreview.addEventListener("click", () => roomImageInput.click());
  roomImageInput.addEventListener("change", () => {
    const file = roomImageInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      selectedRoomImageBase64 = reader.result;
      roomImagePreview.innerHTML = `<img src="${reader.result}">`;
    };
    reader.readAsDataURL(file);
  });
}

// Load & Render Rooms
async function loadRooms() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/rooms`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success) return window.showToast(data.message, "error");

    roomsCache = data.rooms;
    renderRooms(roomsCache);
    updateRoomSummary(roomsCache);
  } catch (error) {
    window.showToast("Failed to load rooms.", "error");
  }
}

function renderRooms(rooms) {
  if (!roomsTableBody) return;
  roomsTableBody.innerHTML = "";

  rooms.forEach((room) => {
    const tr = document.createElement("tr");
    tr.dataset.roomId = room.id;
    tr.dataset.roomType = room.roomType;
    tr.dataset.status = room.status;

    const statusClass = `${room.status.toLowerCase()}-badge`;

    tr.innerHTML = `
      <td>
        <div class="food-info">
          <div class="food-image">
            ${room.roomImage ? `<img src="${room.roomImage}">` : `<i class="bi bi-door-open"></i>`}
          </div>
          <div>
            <strong>Room ${room.roomNumber}</strong>
            <small>${room.roomName}</small>
          </div>
        </div>
      </td>
      <td>${room.roomType}</td>
      <td>${room.guestNumber} Guests</td>
      <td>ETB ${Number(room.price).toLocaleString()}</td>
      <td>
        <span class="status-badge ${statusClass}">
          <span></span>${room.status}
        </span>
      </td>
      <td>
        <div class="table-actions">
          <button class="table-action edit-room"><i class="bi bi-pencil"></i></button>
          <button class="table-action room-status"><i class="bi bi-arrow-repeat"></i></button>
          <button class="table-action delete-room"><i class="bi bi-trash"></i></button>
        </div>
      </td>
    `;
    roomsTableBody.appendChild(tr);
  });
}

function updateRoomSummary(rooms) {
  document.getElementById("totalRooms").textContent = rooms.length;
  document.getElementById("availableRooms").textContent = rooms.filter(
    (r) => r.status === "AVAILABLE",
  ).length;
  document.getElementById("occupiedRooms").textContent = rooms.filter(
    (r) => r.status === "OCCUPIED",
  ).length;
  document.getElementById("reservedRooms").textContent = rooms.filter(
    (r) => r.status === "RESERVED",
  ).length;
  document.getElementById("maintenanceRooms").textContent = rooms.filter(
    (r) => r.status === "MAINTENANCE",
  ).length;
}

// Form Submit
if (roomEditForm) {
  roomEditForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const facilities = Array.from(
      document.querySelectorAll('input[name="facilities"]:checked'),
    ).map((cb) => cb.value);

    const body = {
      roomName: document.getElementById("editRoomName").value,
      roomType: document.getElementById("editRoomType").value,
      price: Number(document.getElementById("editRoomPrice").value),
      guestNumber: Number(document.getElementById("editRoomGuestNumber").value),
      facilities,
      description: document.getElementById("editRoomDescription").value,
      roomImage: selectedRoomImageBase64,
    };

    let url, method;
    if (editingRoomId) {
      url = `${window.API_BASE_URL}/rooms/${editingRoomId}`;
      method = "PATCH";
    } else {
      body.startRoomNumber = Number(
        document.getElementById("editRoomNumber").value,
      );
      body.quantity = Number(document.getElementById("editRoomQuantity").value);
      url = `${window.API_BASE_URL}/rooms`;
      method = "POST";
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        window.showToast(data.message || "Failed to save room.", "error");
        return;
      }

      closeRoomModal();
      window.showToast(data.message || "Room saved.", "success");
      await loadRooms();
    } catch (error) {
      console.error("SUBMIT ERROR:", error);
      window.showToast("Error: " + error.message, "error");
    }
  });
}
// Table actions
if (roomsTableBody) {
  roomsTableBody.addEventListener("click", async (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.roomId);

    if (event.target.closest(".edit-room")) {
      const room = roomsCache.find((r) => r.id === id);
      if (room) openRoomModal(room);
    }
    if (event.target.closest(".delete-room")) {
      const confirmed = await window.showConfirm(
        "Delete Room",
        "Are you sure you want to permanently delete this room ?",
        "danger",
      );

      if (!confirmed) return;

      const response = await fetch(`${window.API_BASE_URL}/rooms/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        window.showToast("Room deleted", "success");
        loadRooms();
      }
    }
    if (event.target.closest(".room-status")) {
      const room = roomsCache.find((r) => r.id === id);
      if (room) openRoomStatusModal(room);
    }
  });
}
/* ===== ROOM STATUS MODAL ===== */
const roomStatusModal = document.getElementById("roomStatusModal");
const newRoomStatus = document.getElementById("newRoomStatus");
const statusRoomNumber = document.getElementById("statusRoomNumber");
const saveRoomStatusBtn = document.getElementById("saveRoomStatusBtn");
let currentRoomStatusId = null;

function openRoomStatusModal(room) {
  currentRoomStatusId = room.id;
  statusRoomNumber.textContent = `Room ${room.roomNumber}`;
  newRoomStatus.value = room.status;
  roomStatusModal.classList.add("active");
}

function closeRoomStatusModal() {
  roomStatusModal.classList.remove("active");
  currentRoomStatusId = null;
}

document
  .getElementById("roomStatusClose")
  ?.addEventListener("click", closeRoomStatusModal);
document
  .getElementById("roomStatusCancelBtn")
  ?.addEventListener("click", closeRoomStatusModal);
document
  .getElementById("roomStatusBackdrop")
  ?.addEventListener("click", closeRoomStatusModal);

if (saveRoomStatusBtn) {
  saveRoomStatusBtn.addEventListener("click", async () => {
    if (!currentRoomStatusId) return;

    try {
      const response = await fetch(
        `${window.API_BASE_URL}/rooms/${currentRoomStatusId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: newRoomStatus.value }),
        },
      );
      const data = await response.json();
      if (data.success) {
        window.showToast("Status updated!", "success");
        closeRoomStatusModal();
        loadRooms();
      } else {
        window.showToast(data.message, "error");
      }
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });
}
// Room Filtering
const roomSearch = document.getElementById("roomSearch");
const roomStatusFilter = document.getElementById("roomStatusFilter");
const roomTypeFilter = document.getElementById("roomTypeFilter");

function applyRoomFilters() {
  const search = roomSearch.value.trim().toLowerCase();
  const status = roomStatusFilter.value.toUpperCase();
  const type = roomTypeFilter.value.toUpperCase();

  const filtered = roomsCache.filter((r) => {
    const matchSearch =
      !search ||
      r.roomNumber.toString().includes(search) ||
      r.roomName.toLowerCase().includes(search);

    const matchStatus = status === "ALL" || r.status === status;
    const matchType = type === "ALL" || r.roomType === type;

    return matchSearch && matchStatus && matchType;
  });

  renderRooms(filtered);
}

roomSearch?.addEventListener("input", applyRoomFilters);
roomStatusFilter?.addEventListener("change", applyRoomFilters);
roomTypeFilter?.addEventListener("change", applyRoomFilters);

/* =====================================================
   ROOM BOOKING MANAGEMENT MODULE
===================================================== */
const bookingsTableBody = document.getElementById("bookingsTableBody");
const saveBookingStatusBtn = document.getElementById("saveBookingStatusBtn");
const bookingStatusModal = document.getElementById("bookingStatusModal");
const statusBookingNumber = document.getElementById("statusBookingNumber");
const newBookingStatus = document.getElementById("newBookingStatus");
const bookingDetailsModal = document.getElementById("bookingDetailsModal");
const detailBookingNumber = document.getElementById("detailBookingNumber");
const detailBookingStatus = document.getElementById("detailBookingStatus");
const detailBookingCreated = document.getElementById("detailBookingCreated");
const detailBookingGuest = document.getElementById("detailBookingGuest");
const detailBookingPhone = document.getElementById("detailBookingPhone");
const detailBookingEmail = document.getElementById("detailBookingEmail");
const detailBookingGuests = document.getElementById("detailBookingGuests");
const detailBookingRoom = document.getElementById("detailBookingRoom");
const detailBookingRoomType = document.getElementById("detailBookingRoomType");
const detailBookingCheckIn = document.getElementById("detailBookingCheckIn");
const detailBookingCheckOut = document.getElementById("detailBookingCheckOut");
const detailBookingNights = document.getElementById("detailBookingNights");
const detailBookingPrice = document.getElementById("detailBookingPrice");
const detailBookingPayment = document.getElementById("detailBookingPayment");
const detailBookingReference = document.getElementById(
  "detailBookingReference",
);
const detailBookingTotal = document.getElementById("detailBookingTotal");
const detailBookingNotes = document.getElementById("detailBookingNotes");
const bookingDetailsCloseBtn = document.getElementById(
  "bookingDetailsCloseBtn",
);
const bookingDetailsClose = document.getElementById("bookingDetailsClose");

let adminPaymentMethods = [];

async function loadAdminPaymentMethods() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/payment-methods`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success) return;

    adminPaymentMethods = data.methods;

    // Populate the New Booking payment dropdown
    const newBookingSelect = document.getElementById("bookingPaymentMethod");
    if (newBookingSelect) {
      newBookingSelect.innerHTML =
        '<option value="">Select payment method</option>';
      data.methods.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.code.toUpperCase();
        opt.textContent = m.label;
        newBookingSelect.appendChild(opt);
      });
    }

    // Populate the Edit Booking payment dropdown
    const editBookingSelect = document.getElementById(
      "editBookingPaymentMethod",
    );
    if (editBookingSelect) {
      editBookingSelect.innerHTML =
        '<option value="">Select payment method</option>';
      data.methods.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.code.toUpperCase();
        opt.textContent = m.label;
        editBookingSelect.appendChild(opt);
      });
    }
  } catch (error) {
    console.error("Failed to load payment methods");
  }
}

let roomBookingCache = [];
let currentBookingId = null;

// Open Details Modal
function openBookingDetailsModal(booking) {
  // Format Date
  const dateStr = new Date(booking.createdAt).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Fill top section
  detailBookingNumber.textContent = booking.bookingNumber;
  detailBookingCreated.textContent = dateStr;
  detailBookingStatus.textContent = booking.status;

  // Fill Customer Info
  detailBookingGuest.textContent = booking.customer.name;
  detailBookingPhone.textContent = booking.customer.phone;
  detailBookingEmail.textContent = booking.customer.email || "Not Provided";
  detailBookingGuests.textContent = booking.guestCount;

  detailBookingRoom.textContent = booking.room.roomName;
  detailBookingRoomType.textContent = booking.room.roomType;
  detailBookingCheckIn.textContent = new Date(
    booking.checkIn,
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  detailBookingCheckOut.textContent = new Date(
    booking.checkOut,
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  detailBookingNights.textContent = booking.nights;
  detailBookingPrice.textContent = `ETB ${Number(booking.pricePerNight).toLocaleString()}`;
  detailBookingPayment.textContent = booking.paymentMethod.code;
  detailBookingReference.textContent = booking.paymentReference;
  detailBookingTotal.textContent = `ETB ${Number(booking.total).toLocaleString()}`;
  detailBookingNotes.textContent = booking.notes || "No additional notes.";

  if (bookingDetailsModal) bookingDetailsModal.classList.add("active");
}
// Close Details Modal
function closeBookingDetailsModal() {
  if (bookingDetailsModal) bookingDetailsModal.classList.remove("active");
}
bookingDetailsClose.addEventListener("click", closeBookingDetailsModal);
bookingDetailsCloseBtn.addEventListener("click", closeBookingDetailsModal);

// document
//   .getElementById("bookingDetailsPrintBtn")
//   ?.addEventListener("click", () => {
//     window.print();
//   });
async function loadBookings() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/room-bookings`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Fail to Load Bookings", "error");
      return;
    }
    roomBookingCache = data.bookings;
    renderBookings(roomBookingCache);
  } catch (error) {
    window.showToast("Network Error please try agin", "error");
  }
}
function renderBookings(bookings) {
  const todayStr = new Date().toISOString().split("T")[0];
  document.getElementById("totalBookings").textContent = bookings.length;
  document.getElementById("pendingBookings").textContent = bookings.filter(
    (b) => b.status === "PENDING",
  ).length;
  document.getElementById("todayCheckIns").textContent = bookings.filter(
    (b) => {
      return new Date(b.checkIn).toISOString().split("T")[0] === todayStr;
    },
  ).length;
  document.getElementById("todayCheckOuts").textContent = bookings.filter(
    (b) => {
      return new Date(b.checkOut).toISOString().split("T")[0] === todayStr;
    },
  ).length;

  const noResults = document.getElementById("bookingNoResults");
  if (bookings.length === 0) {
    bookingsTableBody.innerHTML = "";
    if (noResults) noResults.style.display = "block";
    return;
  } else {
    if (noResults) noResults.style.display = "none";
  }

  if (!bookingsTableBody) return;

  bookingsTableBody.innerHTML = "";
  bookings.forEach((booking) => {
    const tr = document.createElement("tr");
    tr.dataset.bookingId = booking.id;
    tr.dataset.status = booking.status;
    tr.dataset.roomType = booking.room.roomType;
    tr.dataset.roomNumber = booking.room.roomNumber;

    // Format date
    const dateStr = new Date(booking.createdAt).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
    const statusBadge = `${booking.status.toLowerCase()}-badge`;

    tr.innerHTML = `
                  <td>
                <div class="booking-info">
                  <strong>${booking.bookingNumber}</strong>
                  <small>${dateStr}</small>
                </div>
              </td>
              <td>
                <div class="guest-info">
                  <strong>${booking.customer.name}</strong>
                  <small>${booking.customer.phone}</small>
                </div>
              </td>
              <td>
                <strong>${booking.room.roomNumber}</strong>
                <small class="table-subtext">${booking.room.roomType}</small>
              </td>
              <td>${new Date(booking.checkIn).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
              <td>${new Date(booking.checkOut).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
              <td>ETB ${booking.total}</td>
              <td>
                <span class="status-badge ${statusBadge}"
                  ><span></span>${booking.status}</span
                >       
              </td>
              <td>
                <div class="table-actions">
                  <button class="table-action view-booking" title="View">
                    <i class="bi bi-eye"></i>
                  </button>
                  <button
                    class="table-action booking-status"
                    title="Change Status"
                  >
                    <i class="bi bi-arrow-repeat"></i>
                  </button>
                </div>
              </td>
    `;

    bookingsTableBody.appendChild(tr);
  });
}

function openBookingStatusModal(id, bookingNumber, currentStatus) {
  currentBookingId = id;
  statusBookingNumber.textContent = bookingNumber;
  newBookingStatus.value = currentStatus.toLowerCase();
  if (bookingStatusModal) bookingStatusModal.classList.add("active");
}
function closeBookingStatusModal() {
  if (bookingStatusModal) bookingStatusModal.classList.remove("active");
  currentBookingId = null;
}

// Modal Close buttons (X, Cancel, Backdrop)
document
  .getElementById("bookingStatusClose")
  ?.addEventListener("click", closeBookingStatusModal);
document
  .getElementById("bookingStatusCancelBtn")
  ?.addEventListener("click", closeBookingStatusModal);
document
  .getElementById("bookingStatusBackdrop")
  ?.addEventListener("click", closeBookingStatusModal);

// Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && bookingStatusModal?.classList.contains("active")) {
    closeBookingStatusModal();
  }
});

if (bookingsTableBody) {
  bookingsTableBody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.bookingId);
    const status = row.dataset.status;

    if (event.target.closest(".view-booking")) {
      const booking = roomBookingCache.find((b) => b.id === id);
      if (booking) openBookingDetailsModal(booking);
    }
    if (event.target.closest(".booking-status")) {
      const booking = roomBookingCache.find((b) => b.id === id);
      if (booking) {
        openBookingStatusModal(id, booking.bookingNumber, status);
      }
    }
  });
}

if (saveBookingStatusBtn) {
  saveBookingStatusBtn.addEventListener("click", async () => {
    if (!currentBookingId) return;

    const newStatus = newBookingStatus.value.toUpperCase().replace("-", "_");
    try {
      const response = await fetch(
        `${window.API_BASE_URL}/room-bookings/${currentBookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "Failed to update status", "error");
        return;
      }

      window.showToast("Booking status updated!", "success");
      closeBookingStatusModal();
      await loadNotifications();
      await loadBookings();
    } catch (error) {
      window.showToast("Network Error please try agin", "error");
    }
  });
}

// FILTERING

const bookingSearch = document.getElementById("bookingSearch");
const bookingStatusFilter = document.getElementById("bookingStatusFilter");
const bookingRoomFilter = document.getElementById("bookingRoomFilter");

function applyBookingFilters() {
  const search = bookingSearch.value.trim().toLowerCase();
  const status = bookingStatusFilter.value.toUpperCase().replace("-", "_");
  const roomType = bookingRoomFilter.value.toUpperCase();

  const filtered = roomBookingCache.filter((b) => {
    const matchSearch =
      !search ||
      b.bookingNumber.toLowerCase().includes(search) ||
      b.customer.name.toLowerCase().includes(search) ||
      b.customer.phone.includes(search) ||
      b.room.roomNumber.includes(search);

    const matchStatus = status === "ALL" || b.status === status;
    const matchRoom = roomType === "ALL" || b.room.roomType === roomType;

    return matchSearch && matchStatus && matchRoom;
  });

  renderBookings(filtered);
}

bookingSearch?.addEventListener("input", applyBookingFilters);
bookingStatusFilter?.addEventListener("change", applyBookingFilters);
bookingRoomFilter?.addEventListener("change", applyBookingFilters);

/* =====================================================
   ADMIN NEW BOOKING MODULE
===================================================== */
const addBookingBtn = document.getElementById("addBookingBtn");
const bookingModal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");
const bookingRoomSelect = document.getElementById("bookingRoom");
const bookingRoomPrice = document.getElementById("bookingRoomPrice");
const bookingCheckIn = document.getElementById("bookingCheckIn");
const bookingCheckOut = document.getElementById("bookingCheckOut");
const bookingNights = document.getElementById("bookingNights");
const bookingTotalPrice = document.getElementById("bookingTotalPrice");
const bookingGrandTotal = document.getElementById("bookingGrandTotal");

let selectedAdminRoomPrice = 0;
let selectedAdminRoomType = "";

// Open modal: load available rooms, reset form
async function openAdminBookingModal() {
  await loadRooms();
  bookingForm.reset();
  document.getElementById("availabilityMessage").style.display = "none";
  selectedAdminRoomPrice = 0;
  selectedAdminRoomType = "";
  bookingRoomPrice.value = "ETB 0";
  bookingNights.textContent = "0";
  bookingTotalPrice.textContent = "ETB 0";
  bookingGrandTotal.textContent = "ETB 0";

  // Fill the room select with available rooms only
  bookingRoomSelect.innerHTML = '<option value="">Select a room</option>';

  const availableRooms = (
    typeof roomsCache !== "undefined" ? roomsCache : []
  ).filter((r) => r.status === "AVAILABLE" && r.isActive);

  if (availableRooms.length === 0) {
    bookingRoomSelect.innerHTML =
      '<option value="">No rooms available</option>';
  } else {
    availableRooms.forEach((room) => {
      const opt = document.createElement("option");
      opt.value = room.id;
      opt.dataset.price = room.price;
      opt.dataset.roomType = room.roomType;
      opt.textContent = `Room ${room.roomNumber} — ${room.roomName} (ETB ${Number(room.price).toLocaleString()})`;
      bookingRoomSelect.appendChild(opt);
    });
  }

  const today = new Date().toISOString().split("T")[0];
  bookingCheckIn.min = today;
  bookingCheckOut.min = today;

  bookingModal.classList.add("active");
}

function closeAdminBookingModal() {
  bookingModal.classList.remove("active");
}

// Wire open/close
addBookingBtn?.addEventListener("click", openAdminBookingModal);
document
  .getElementById("bookingModalClose")
  ?.addEventListener("click", closeAdminBookingModal);
document
  .getElementById("bookingCancelBtn")
  ?.addEventListener("click", closeAdminBookingModal);
document
  .getElementById("bookingModalBackdrop")
  ?.addEventListener("click", closeAdminBookingModal);

// Room selection → update price
bookingRoomSelect?.addEventListener("change", () => {
  const selected = bookingRoomSelect.options[bookingRoomSelect.selectedIndex];
  selectedAdminRoomPrice = Number(selected.dataset.price) || 0;
  selectedAdminRoomType = selected.dataset.roomType;
  bookingRoomPrice.value = `ETB ${selectedAdminRoomPrice.toLocaleString()}`;
  bookingTotalPrice.textContent = `ETB ${selectedAdminRoomPrice.toLocaleString()}`;
  calculateAdminTotal();

  if (bookingCheckIn.value && bookingCheckOut.value) {
    bookingCheckOut.dispatchEvent(new Event("change"));
  }
});

// Date change → calculate total
function calculateAdminTotal() {
  if (!bookingCheckIn.value || !bookingCheckOut.value) {
    bookingNights.textContent = "0";
    bookingGrandTotal.textContent = "ETB 0";
    return;
  }
  const start = new Date(bookingCheckIn.value);
  const end = new Date(bookingCheckOut.value);
  const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    bookingNights.textContent = "0";
    bookingGrandTotal.textContent = "ETB 0";
    return;
  }
  bookingNights.textContent = nights;
  bookingGrandTotal.textContent = `ETB ${(nights * selectedAdminRoomPrice).toLocaleString()}`;
}

bookingCheckIn?.addEventListener("change", () => {
  if (bookingCheckOut.value) {
    bookingCheckOut.value = "";
    bookingCheckOut.dispatchEvent(new Event("change"));
  }
  bookingCheckOut.min = bookingCheckIn.value;
  calculateAdminTotal();
});
bookingCheckOut?.addEventListener("change", calculateAdminTotal);

// Availability checker

bookingCheckOut?.addEventListener("change", async () => {
  const msgBox = document.getElementById("availabilityMessage");
  const submitBtn = document.querySelector(
    "#bookingForm button[type='submit']",
  );
  if (
    !bookingCheckIn.value ||
    !bookingCheckOut.value ||
    !selectedAdminRoomType
  ) {
    msgBox.style.display = "none";
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
      submitBtn.style.cursor = "pointer";
    }
    return;
  }
  msgBox.style.display = "block";
  msgBox.textContent = "Checking availability...";
  msgBox.style.color = "#aaa";
  try {
    const res = await fetch(
      `${window.API_BASE_URL}/rooms/check-availability?roomType=${selectedAdminRoomType}&checkIn=${bookingCheckIn.value}&checkOut=${bookingCheckOut.value}`,
      {
        credentials: "include",
      },
    );
    const data = await res.json();
    if (data.success) {
      msgBox.style.color = "#48a868";
      msgBox.textContent = data.message;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
        submitBtn.style.cursor = "pointer";
      }
    } else {
      msgBox.style.color = "#d05a5a";
      msgBox.textContent = data.message;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.5";
        submitBtn.style.cursor = "not-allowed";
      }
    }
  } catch (error) {
    msgBox.style.display = "none";
  }
});

// Submit
bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const roomId = Number(bookingRoomSelect.value);

  if (!roomId) {
    window.showToast("Please select a room.", "error");
    return;
  }

  const body = {
    customerName: document.getElementById("bookingGuestName").value.trim(),
    phone: document.getElementById("bookingGuestPhone").value.trim(),
    email: document.getElementById("bookingGuestEmail").value.trim(),
    roomId,
    checkIn: bookingCheckIn.value,
    checkOut: bookingCheckOut.value,
    guestCount: Number(document.getElementById("bookingGuestCount").value),
    paymentMethod: document.getElementById("bookingPaymentMethod").value,
    paymentReference: document
      .getElementById("bookingPaymentReference")
      .value.trim(),
    notes: document.getElementById("bookingNotes").value.trim(),
  };

  try {
    const response = await fetch(`${window.API_BASE_URL}/room-bookings/admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(body),
    });

    const data = await response.json();
    if (!data.success || !response.ok) {
      if (data.errors && data.errors.length > 0) {
        // Show the first error (or join them together)
        const errorMsg = data.errors.map((err) => err.message).join(" | ");
        window.showToast(errorMsg, "error");
      } else {
        window.showToast(data.message || "Failed to create booking.", "error");
      }

      return;
    }

    window.showToast(
      `Booking ${data.booking.bookingNumber} created!`,
      "success",
    );
    closeAdminBookingModal();
    await loadBookings();
    await loadRooms();
  } catch (error) {
    window.showToast("Network error. Try again.", "error");
  }
});

/* =====================================================
   VENUE MANAGEMENT MODULE
===================================================== */
const venuesTableBody = document.getElementById("venuesTableBody");
const totalVenues = document.getElementById("totalVenues");
const availableVenues = document.getElementById("availableVenues");
const bookedVenues = document.getElementById("bookedVenues");

const addVenueBtn = document.getElementById("addVenueBtn");

const venueEditModal = document.getElementById("venueEditModal");
const venueEditForm = document.getElementById("venueEditForm");

const editVenueName = document.getElementById("editVenueName");
const editVenueCategory = document.getElementById("editVenueCategory");
const editVenueCapacity = document.getElementById("editVenueCapacity");
const editVenuePrice = document.getElementById("editVenuePrice");
const editVenueStatus = document.getElementById("editVenueStatus");
const venueImageInput = document.getElementById("venueImageInput");
const venueImagePreview = document.getElementById("venueImagePreview");

const editVenueFacilities = document.getElementById("editVenueFacilities");
const editVenueDescription = document.getElementById("editVenueDescription");

const saveVenueText = document.getElementById("saveVenueText");
const venueEditModalTitle = document.getElementById("venueEditModalTitle");

const venueEditCancelBtn = document.getElementById("venueEditCancelBtn");
const venueEditClose = document.getElementById("venueEditClose");
const venueEditBackdrop = document.getElementById("venueEditBackdrop");

let venuesCache = [];
let editingVenueId = null;
let selectedVenueImageBase64 = null;

async function loadVenues() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/venues`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Fail to load Venues", "error");
      return;
    }
    venuesCache = data.venues;
    renderVenues(venuesCache);
  } catch (error) {
    window.showToast(error || "network fail", "error");
  }
}
function renderVenues(venues) {
  if (!venuesTableBody) return;
  totalVenues.textContent = venues.length;
  availableVenues.textContent = venues.filter(
    (v) => v.status === "AVAILABLE",
  ).length;
  bookedVenues.textContent = venues.filter((v) => v.status === "BOOKED").length;

  venuesTableBody.innerHTML = "";

  venues.forEach((venue) => {
    const tr = document.createElement("tr");
    tr.dataset.venueId = venue.id;
    tr.dataset.category = venue.category;
    tr.dataset.status = venue.status;
    tr.dataset.price = venue.price;

    const statusClass = `${venue.status.toLowerCase()}-badge`;

    tr.innerHTML = `
            <td>
              <div class="venue-info">
                <div class="venue-table-icon">
                  <i class="bi bi-easel2"></i>
                </div>
                <div>
                  <strong>${venue.name}</strong>
                  <small>${venue.venueCode}</small>
                </div>
              </div>
            </td>
            <td>${venue.category}</td>
            <td>${venue.capacity}</td>
            <td>ETB ${Number(venue.price).toLocaleString()}</td>
            <td>
              <span class="status-badge ${statusClass}">
                <span></span>${venue.status}
              </span>
            </td>
            <td>
              <div class="table-actions">
                <button
                  type="button"
                  class="table-action edit-venue"
                  title="Edit"
                >
                  <i class="bi bi-pencil-square"></i>
                </button>
                <button
                  type="button"
                  class="table-action view-venue"
                  title="View"
                >
                  <i class="bi bi-eye"></i>
                </button>
                <button
                  type="button"
                  class="table-action venue-status"
                  title="Change Status"
                >
                  <i class="bi bi-arrow-repeat"></i>
                </button>
                <button
                  type="button"
                  class="table-action delete-venue"
                  title="Delete"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </td>
    `;

    venuesTableBody.appendChild(tr);
  });
}

function openAddVenueModal() {
  resetVenueModal();
  venueEditModalTitle.textContent = "Add Venue";
  saveVenueText.textContent = "Save Venue";
  venueEditModal.classList.add("active");
}
function openEditVenueModal(venue) {
  resetVenueModal();
  editingVenueId = venue.id;
  selectedVenueImageBase64 = venue.image || null;

  editVenueName.value = venue.name;
  editVenueCategory.value = venue.category;
  editVenueCapacity.value = venue.capacity;
  editVenuePrice.value = Number(venue.price);
  editVenueStatus.value = venue.status;
  editVenueDescription.value = venue.discription || "";
  document.querySelectorAll('input[name="venueFacilities"]').forEach((cb) => {
    cb.checked = (venue.facilities || []).includes(cb.value);
  });

  if (venue.image && venueImagePreview) {
    venueImagePreview.innerHTML = `<img src="${venue.image}" alt="Preview">`;
  }

  venueEditModalTitle.textContent = "Edit Venue";
  saveVenueText.textContent = "Update Venue";
  venueEditModal.classList.add("active");
}
function closeVenueModal() {
  venueEditModal.classList.remove("active");
  resetVenueModal();
}
function resetVenueModal() {
  venueEditForm.reset();
  editingVenueId = null;
  selectedVenueImageBase64 = null;
  if (venueImagePreview) {
    venueImagePreview.innerHTML = `
      <i class="bi bi-cloud-arrow-up"></i>
      <span>Click to choose venue image</span>
    `;
  }
}
venueEditCancelBtn?.addEventListener("click", closeVenueModal);
venueEditClose?.addEventListener("click", closeVenueModal);
venueEditBackdrop?.addEventListener("click", closeVenueModal);

addVenueBtn?.addEventListener("click", openAddVenueModal);

// Image upload
if (venueImagePreview && venueImageInput) {
  venueImagePreview.addEventListener("click", () => venueImageInput.click());
  venueImageInput.addEventListener("change", () => {
    const file = venueImageInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      selectedVenueImageBase64 = reader.result;
      venueImagePreview.innerHTML = `<img src="${reader.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  });
}

if (venueEditForm) {
  venueEditForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const facilities = Array.from(
      document.querySelectorAll('input[name="venueFacilities"]:checked'),
    ).map((cb) => cb.value);

    const body = {
      name: editVenueName.value.trim(),
      category: editVenueCategory.value.toUpperCase(),
      capacity: Number(editVenueCapacity.value),
      price: Number(editVenuePrice.value),
      facilities,
      description: editVenueDescription.value.trim(),
      image: selectedVenueImageBase64,
      status: editVenueStatus.value.toUpperCase(),
    };

    let url, method;
    if (editingVenueId) {
      url = `${window.API_BASE_URL}/venues/${editingVenueId}`;
      method = "PATCH";
    } else {
      url = `${window.API_BASE_URL}/venues`;
      method = "POST";
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "Failed to save venue.", "error");
        return;
      }

      closeVenueModal();
      window.showToast(data.message || "Venue saved.", "success");
      await loadVenues();
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });
}
/* =====================================================
   VENUE STATUS MODAL
===================================================== */
const venueStatusModal = document.getElementById("venueStatusModal");
const newVenueStatus = document.getElementById("newVenueStatus");
const statusVenueName = document.getElementById("statusVenueName");
const statusVenueId = document.getElementById("statusVenueId");
const saveVenueStatusBtn = document.getElementById("saveVenueStatusBtn");
let currentVenueStatusId = null;

function openVenueStatusModal(venue) {
  currentVenueStatusId = venue.id;
  statusVenueName.textContent = venue.name;
  statusVenueId.textContent = venue.venueCode;
  newVenueStatus.value = venue.status.toLowerCase();
  venueStatusModal.classList.add("active");
}

function closeVenueStatusModal() {
  venueStatusModal.classList.remove("active");
  currentVenueStatusId = null;
}

document
  .getElementById("venueStatusClose")
  ?.addEventListener("click", closeVenueStatusModal);
document
  .getElementById("venueStatusCancelBtn")
  ?.addEventListener("click", closeVenueStatusModal);
document
  .getElementById("venueStatusBackdrop")
  ?.addEventListener("click", closeVenueStatusModal);

if (saveVenueStatusBtn) {
  saveVenueStatusBtn.addEventListener("click", async () => {
    if (!currentVenueStatusId) return;

    const status = newVenueStatus.value.toUpperCase();

    try {
      const response = await fetch(
        `${window.API_BASE_URL}/venues/${currentVenueStatusId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "Failed to update status.", "error");
        return;
      }
      closeVenueStatusModal();
      window.showToast("Status updated.", "success");
      await loadVenues();
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });
}

if (venuesTableBody) {
  venuesTableBody.addEventListener("click", async (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.venueId);

    if (event.target.closest(".edit-venue")) {
      const venue = venuesCache.find((v) => v.id === id);
      if (venue) openEditVenueModal(venue);
      return;
    }

    if (event.target.closest(".venue-status")) {
      const venue = venuesCache.find((v) => v.id === id);
      if (venue) openVenueStatusModal(venue);
      return;
    }

    if (event.target.closest(".delete-venue")) {
      const confirmed = await window.showConfirm(
        "Delete Venue/Hall",
        "Are you sure you want to delete this venue ?",
        "danger",
      );
      if (!confirmed) return;

      try {
        const response = await fetch(`${window.API_BASE_URL}/venues/${id}`, {
          method: "DELETE",
          credentials: "include",
        });
        const data = await response.json();
        if (data.success) {
          window.showToast("Venue deleted.", "success");
          await loadVenues();
        } else {
          window.showToast(data.message || "Failed to delete venue.", "error");
        }
      } catch (error) {
        window.showToast("Network error.", "error");
      }
      return;
    }

    if (event.target.closest(".view-venue")) {
      const venue = venuesCache.find((v) => v.id === id);
      if (venue) openVenueDetailsModal(venue);
      return;
    }
  });
}

function openVenueDetailsModal(venue) {
  document.getElementById("detailVenueName").textContent = venue.name;
  document.getElementById("detailVenueId").textContent = venue.venueCode;
  document.getElementById("detailVenueCategory").textContent = venue.category;
  document.getElementById("detailVenueCapacity").textContent =
    venue.capacity + " guests";
  document.getElementById("detailVenuePrice").textContent =
    "ETB " + Number(venue.price).toLocaleString();
  document.getElementById("detailVenueAvailability").textContent = venue.status;
  document.getElementById("detailVenueDescription").textContent =
    venue.description || "No description.";

  const facilitiesBox = document.getElementById("detailVenueFacilities");
  facilitiesBox.innerHTML = (venue.facilities || [])
    .map((f) => `<span><i class="bi bi-check-circle"></i> ${f}</span>`)
    .join("");

  document.getElementById("venueDetailsModal").classList.add("active");
}

document.getElementById("venueDetailsClose")?.addEventListener("click", () => {
  document.getElementById("venueDetailsModal").classList.remove("active");
});
document
  .getElementById("venueDetailsCloseBtn")
  ?.addEventListener("click", () => {
    document.getElementById("venueDetailsModal").classList.remove("active");
  });
document
  .getElementById("venueDetailsBackdrop")
  ?.addEventListener("click", () => {
    document.getElementById("venueDetailsModal").classList.remove("active");
  });

/* =====================================================
   VENUE FILTERS
===================================================== */
const venueSearch = document.getElementById("venueSearch");
const venueCategoryFilter = document.getElementById("venueCategoryFilter");
const venueStatusFilter = document.getElementById("venueStatusFilter");

function applyVenueFilters() {
  const search = venueSearch.value.trim().toLowerCase();
  const category = venueCategoryFilter.value.toUpperCase();
  const status = venueStatusFilter.value.toUpperCase();

  const filtered = venuesCache.filter((v) => {
    const matchesSearch =
      !search ||
      v.name.toLowerCase().includes(search) ||
      v.venueCode.toLowerCase().includes(search);

    const matchesCategory = category === "ALL" || v.category === category;
    const matchesStatus = status === "ALL" || v.status === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  renderVenues(filtered);
}

venueSearch?.addEventListener("input", applyVenueFilters);
venueCategoryFilter?.addEventListener("change", applyVenueFilters);
venueStatusFilter?.addEventListener("change", applyVenueFilters);

/* =====================================================
   VENUE BOOKING  MODAL MANAGEMENT
===================================================== */
const totalVenueBookings = document.getElementById("totalVenueBookings");
const pendingVenueBookings = document.getElementById("pendingVenueBookings");
const confirmedVenueBookings = document.getElementById(
  "confirmedVenueBookings",
);
const venueBookingRevenue = document.getElementById("venueBookingRevenue");

const venueBookingSearch = document.getElementById("venueBookingSearch");
const venueBookingStatusFilter = document.getElementById(
  "venueBookingStatusFilter",
);
const venueBookingCategoryFilter = document.getElementById(
  "venueBookingCategoryFilter",
);

const venueBookingsTableBody = document.getElementById(
  "venueBookingsTableBody",
);

const venueBookingDetailsModal = document.getElementById(
  "venueBookingDetailsModal",
);
// VENUE BOOKING VIEW DETAIL
const detailVenueBookingNumber = document.getElementById(
  "detailVenueBookingNumber",
);
const detailVenueBookingStatus = document.getElementById(
  "detailVenueBookingStatus",
);
const detailVenueBookingCustomer = document.getElementById(
  "detailVenueBookingCustomer",
);
const detailVenueBookingPhone = document.getElementById(
  "detailVenueBookingPhone",
);
const detailVenueBookingEmail = document.getElementById(
  "detailVenueBookingEmail",
);
const detailVenueBookingVenue = document.getElementById(
  "detailVenueBookingVenue",
);
const detailVenueBookingCategory = document.getElementById(
  "detailVenueBookingCategory",
);
const detailVenueBookingEventType = document.getElementById(
  "detailVenueBookingEventType",
);
const detailVenueBookingDate = document.getElementById(
  "detailVenueBookingDate",
);
const detailVenueBookingGuests = document.getElementById(
  "detailVenueBookingGuests",
);
const detailVenueBookingAmount = document.getElementById(
  "detailVenueBookingAmount",
);
const detailVenueBookingPayment = document.getElementById(
  "detailVenueBookingPayment",
);
const detailVenueBookingReference = document.getElementById(
  "detailVenueBookingReference",
);
const detailVenueBookingCreated = document.getElementById(
  "detailVenueBookingCreated",
);
const detailVenueBookingNotes = document.getElementById(
  "detailVenueBookingNotes",
);

const venueBookingDetailsCloseBtn = document.getElementById(
  "venueBookingDetailsCloseBtn",
);
const venueBookingDetailsClose = document.getElementById(
  "venueBookingDetailsClose",
);
const venueBookingDetailsBackdrop = document.getElementById(
  "venueBookingDetailsBackdrop",
);

// VENUE BOOKING STATUS CHANGE
const venueBookingStatusModal = document.getElementById(
  "venueBookingStatusModal",
);
const statusVenueBookingNumber = document.getElementById(
  "statusVenueBookingNumber",
);
const statusVenueBookingCustomer = document.getElementById(
  "statusVenueBookingCustomer",
);
const newVenueBookingStatus = document.getElementById("newVenueBookingStatus");

const venueBookingStatusBackdrop = document.getElementById(
  "venueBookingStatusBackdrop",
);
const venueBookingStatusClose = document.getElementById(
  "venueBookingStatusClose",
);
const venueBookingStatusCancelBtn = document.getElementById(
  "venueBookingStatusCancelBtn",
);

const saveVenueBookingStatusBtn = document.getElementById(
  "saveVenueBookingStatusBtn",
);

let venueBookingCache = [];
let currentVenueBookingId = null;

async function loadVenueBookings() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/venue-bookings`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Failed to load bookings.", "error");
    }
    venueBookingCache = data.venuebookings;
    renderVenueBooking(venueBookingCache);
  } catch (error) {
    window.showToast("Network Error, try again", "error");
  }
}

function renderVenueBooking(venuebookings) {
  if (!venueBookingsTableBody) return;
  venueBookingsTableBody.innerHTML = "";

  const totalRevenue = venuebookings.reduce(
    (sum, v) => sum + Number(v.amount),
    0,
  );

  totalVenueBookings.textContent = Number(venuebookings.length);
  pendingVenueBookings.textContent = Number(
    venuebookings.filter((v) => v.status === "PENDING").length,
  );
  confirmedVenueBookings.textContent = Number(
    venuebookings.filter((v) => v.status === "CONFIRMED").length,
  );
  venueBookingRevenue.textContent = `ETB ${totalRevenue.toLocaleString()}`;

  const noResults = document.getElementById("venueBookingNoResults");
  if (venuebookings.length === 0) {
    venueBookingsTableBody.innerHTML = "";
    if (noResults) noResults.style.display = "block";
    return;
  } else {
    if (noResults) noResults.style.display = "none";
  }

  venuebookings.forEach((vb) => {
    const tr = document.createElement("tr");
    tr.dataset.venueBookingId = vb.id;
    tr.dataset.category = vb.venue.category;
    tr.dataset.status = vb.status;

    const properCreatedDate = new Date(vb.createdAt).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
    const properBookedDate = new Date(vb.eventDate).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "numeric",
    });
    const statusClass = `${vb.status.toLowerCase()}-badge`;

    tr.innerHTML = `
      <td>
        <strong>${vb.bookingNumber}</strong>
        <small style="display:block; color:#888; font-size:11px;">${properCreatedDate}</small>
      </td>
      <td>
        <div class="customer-info">
          <div class="customer-avatar">${vb.customer.name.charAt(0).toUpperCase()}</div>
          <div>
            <strong>${vb.customer.name}</strong>
            <small>${vb.customer.phone}</small>
          </div>
        </div>
      </td>
      <td>${vb.venue.name}</td>
      <td>${properBookedDate}</td>
      <td>ETB ${Number(vb.amount).toLocaleString()}</td>
      <td>
        <span class="status-badge ${statusClass}">
          <span></span>${vb.status}
        </span>
      </td>
      <td>
        <div class="table-actions">
          <button
            type="button"
            class="table-action view-venue-booking"
            title="View"
          >
            <i class="bi bi-eye"></i>
          </button>

          <button
            type="button"
            class="table-action venue-booking-status"
            title="Change Status"
          >
            <i class="bi bi-arrow-repeat"></i>
          </button>
        </div>
      </td>
    `;
    venueBookingsTableBody.appendChild(tr);
  });
}

venueBookingCategoryFilter?.addEventListener(
  "change",
  applyVenueBookingFilters,
);
venueBookingStatusFilter?.addEventListener("change", applyVenueBookingFilters);
venueBookingSearch?.addEventListener("input", applyVenueBookingFilters);

function applyVenueBookingFilters() {
  const search = venueBookingSearch.value.trim().toLowerCase();
  const venueStatus = venueBookingStatusFilter.value.toUpperCase();
  const venueCategory = venueBookingCategoryFilter.value.toUpperCase();

  const filtered = venueBookingCache.filter((b) => {
    const bookingSearchMatch =
      !search ||
      b.bookingNumber.toLowerCase().includes(search) ||
      b.customer.name.toLowerCase().includes(search) ||
      b.customer.phone.includes(search);

    const bookingStatusMatch =
      venueStatus === "ALL" || b.status === venueStatus;
    const bookingCategoryMatch =
      venueCategory === "ALL" || b.venue.category === venueCategory;

    return bookingSearchMatch && bookingStatusMatch && bookingCategoryMatch;
  });

  renderVenueBooking(filtered);
}

if (venueBookingsTableBody) {
  venueBookingsTableBody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.venueBookingId);
    const venueB = venueBookingCache.find((vb) => vb.id === id);
    if (!venueB) return;
    if (event.target.closest(".view-venue-booking")) {
      openVenueBookingDetailModal(venueB);
    }
    if (event.target.closest(".venue-booking-status")) {
      openVenueBookingStatusModal(venueB);
    }
  });
}

venueBookingDetailsCloseBtn?.addEventListener(
  "click",
  closeVenueBookingDetailModal,
);
venueBookingDetailsClose?.addEventListener(
  "click",
  closeVenueBookingDetailModal,
);
venueBookingDetailsBackdrop?.addEventListener(
  "click",
  closeVenueBookingDetailModal,
);

venueBookingStatusClose?.addEventListener(
  "click",
  closeVenueBookingStatusModal,
);
venueBookingStatusBackdrop?.addEventListener(
  "click",
  closeVenueBookingStatusModal,
);
venueBookingStatusCancelBtn?.addEventListener(
  "click",
  closeVenueBookingStatusModal,
);

function openVenueBookingDetailModal(venueB) {
  const bookingDate = new Date(venueB.eventDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const bookedDate = new Date(venueB.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  detailVenueBookingNumber.textContent = venueB.bookingNumber;
  detailVenueBookingStatus.textContent = venueB.status;
  detailVenueBookingCustomer.textContent = venueB.customer.name;
  detailVenueBookingPhone.textContent = venueB.customer.phone;
  detailVenueBookingEmail.textContent = venueB.customer.email;
  detailVenueBookingVenue.textContent = venueB.venue.name;
  detailVenueBookingCategory.textContent = venueB.venue.category;
  detailVenueBookingEventType.textContent = venueB.eventType;
  detailVenueBookingDate.textContent = bookingDate;
  detailVenueBookingGuests.textContent = venueB.guestCount;
  detailVenueBookingAmount.textContent = `ETB ${Number(venueB.amount).toLocaleString()}`;
  detailVenueBookingPayment.textContent = venueB.paymentMethod.code;
  detailVenueBookingReference.textContent = venueB.paymentReference || "N/A";
  detailVenueBookingCreated.textContent = bookedDate;
  detailVenueBookingNotes.textContent = venueB.notes || "No notes.";

  venueBookingDetailsModal.classList.add("active");
}

function openVenueBookingStatusModal(venueB) {
  statusVenueBookingNumber.textContent = venueB.bookingNumber;
  statusVenueBookingCustomer.textContent = venueB.customer.name;
  newVenueBookingStatus.value = venueB.status.toLowerCase();

  currentVenueBookingId = Number(venueB.id);
  venueBookingStatusModal.classList.add("active");
}

if (saveVenueBookingStatusBtn) {
  saveVenueBookingStatusBtn.addEventListener("click", async () => {
    if (!currentVenueBookingId) return;
    const newStatus = newVenueBookingStatus.value.toUpperCase();

    try {
      const response = await fetch(
        `${window.API_BASE_URL}/venue-bookings/${currentVenueBookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "failed to change Status", "error");
        return;
      }
      window.showToast(data.message || "Status Changed", "success");
      closeVenueBookingStatusModal();
      await loadNotifications();
      await loadVenueBookings();
      await loadVenues();
    } catch (error) {
      window.showToast("Network Error", "error");
    }
  });
}

function closeVenueBookingDetailModal() {
  venueBookingDetailsModal.classList.remove("active");
}
function closeVenueBookingStatusModal() {
  venueBookingStatusModal.classList.remove("active");
  currentVenueBookingId = null;
}
// document
//   .getElementById("venueDetailsPrintBtn")
//   ?.addEventListener("click", () => {
//     window.print();
//   });

/* =====================================================
   ADMIN NEW VENUE BOOKING
===================================================== */
const addVenueBookingBtn = document.getElementById("addVenueBookingBtn");
const adminVenueBookingModal = document.getElementById(
  "adminVenueBookingModal",
);
const adminVenueBookingForm = document.getElementById("adminVenueBookingForm");
const adminVenueSelect = document.getElementById("adminVenueSelect");
const adminVenuePayment = document.getElementById("adminVenuePayment");
const adminVenueCustomer = document.getElementById("adminVenueCustomer");
const adminVenuePhone = document.getElementById("adminVenuePhone");
const adminVenueEmail = document.getElementById("adminVenueEmail");
const adminVenueEventType = document.getElementById("adminVenueEventType");
const adminVenueEventDate = document.getElementById("adminVenueEventDate");
const adminVenueReference = document.getElementById("adminVenueReference");
const adminVenueNotes = document.getElementById("adminVenueNotes");

const adminVenueSaveBtn = document.getElementById("adminVenueSaveBtn");

const adminVenueBookingBackdrop = document.getElementById(
  "adminVenueBookingBackdrop",
);
const adminVenueBookingClose = document.getElementById(
  "adminVenueBookingClose",
);
const adminVenueCancelBtn = document.getElementById("adminVenueCancelBtn");

let adminSelectedVenueId = null;

async function openAdminVenueBookingModal() {
  await loadVenues();
  adminVenueBookingForm.reset();
  document.getElementById("venueAvailabilityMessage").style.display = "none";
  const today = new Date().toISOString().split("T")[0];
  adminVenueEventDate.min = today;

  adminVenueSelect.innerHTML = '<option value="">Select a venue</option>';
  const availableVenues = (
    typeof venuesCache !== "undefined" ? venuesCache : []
  ).filter((v) => v.status === "AVAILABLE" && v.isActive);

  if (availableVenues.length === 0) {
    adminVenueSelect.innerHTML =
      '<option value="">No venues available</option>';
  } else {
    availableVenues.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.id;
      opt.dataset.category = v.category;
      opt.textContent = `${v.name} — ETB ${Number(v.price).toLocaleString()}`;
      adminVenueSelect.appendChild(opt);
    });
  }

  adminVenuePayment.innerHTML = '<option value="">Select payment</option>';
  if (typeof adminPaymentMethods !== "undefined") {
    adminPaymentMethods.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.code.toUpperCase();
      opt.textContent = m.label;
      adminVenuePayment.appendChild(opt);
    });
  }
  adminVenueBookingModal.classList.add("active");
}

adminVenueEventDate?.addEventListener("change", async () => {
  const msgBox = document.getElementById("venueAvailabilityMessage");
  const submitBtn = document.querySelector(
    "#adminVenueBookingForm button[type='submit']",
  );
  if (!adminVenueEventDate.value || !adminSelectedVenueId) {
    if (msgBox) msgBox.style.display = "none";
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
      submitBtn.style.cursor = "pointer";
    }
    return;
  }
  if (msgBox) {
    msgBox.style.display = "block";
    msgBox.textContent = "Checking availability...";
    msgBox.style.color = "#aaa";
  }
  try {
    const res = await fetch(
      `${window.API_BASE_URL}/venues/check-availability?venueId=${adminSelectedVenueId}&eventDate=${adminVenueEventDate.value}`,
      {
        credentials: "include",
      },
    );
    const data = await res.json();
    if (msgBox) {
      if (data.success) {
        msgBox.style.color = "#48a868";
        msgBox.textContent = data.message;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = "1";
          submitBtn.style.cursor = "pointer";
        }
      } else {
        msgBox.style.color = "#d05a5a";
        msgBox.textContent = data.message;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.style.opacity = "0.5";
          submitBtn.style.cursor = "not-allowed";
        }
      }
    }
  } catch (error) {
    if (msgBox) msgBox.style.display = "none";
  }
});
adminVenueSelect?.addEventListener("change", () => {
  const selected = adminVenueSelect.options[adminVenueSelect.selectedIndex];
  adminSelectedVenueId = Number(selected.value) || null;
  if (adminVenueEventDate.value && adminSelectedVenueId) {
    adminVenueEventDate.dispatchEvent(new Event("change"));
  }
});

function closeAdminVenueBookingModal() {
  adminVenueBookingModal.classList.remove("active");
}

// Wire open/close
addVenueBookingBtn?.addEventListener("click", openAdminVenueBookingModal);
adminVenueBookingClose?.addEventListener("click", closeAdminVenueBookingModal);
adminVenueCancelBtn?.addEventListener("click", closeAdminVenueBookingModal);
adminVenueBookingBackdrop?.addEventListener(
  "click",
  closeAdminVenueBookingModal,
);

// Submit
adminVenueBookingForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = {
    venueId: Number(adminVenueSelect.value),
    customerName: adminVenueCustomer.value.trim(),
    phone: adminVenuePhone.value.trim(),
    email: adminVenueEmail.value.trim(),
    eventType: adminVenueEventType.value.trim(),
    eventDate: adminVenueEventDate.value,
    paymentMethod: adminVenuePayment.value,
    paymentReference: adminVenueReference.value.trim(),
    notes: document.getElementById("adminVenueNotes").value.trim(),
    status: "CONFIRMED",
  };

  if (!body.venueId || !body.eventDate || !body.paymentMethod) {
    window.showToast("Please fill all required fields.", "error");
    return;
  }

  try {
    const response = await fetch(`${window.API_BASE_URL}/venue-bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(body),
    });

    const data = await response.json();
    if (!data.success || !response.ok) {
      // ✅ Check if Zod sent an array of specific errors
      if (data.errors && data.errors.length > 0) {
        // Show the first error (or join them together)
        const errorMsg = data.errors.map((err) => err.message).join(" | ");
        window.showToast(errorMsg, "error");
      } else {
        window.showToast(data.message || "Failed to create booking.", "error");
      }
      return;
    }

    window.showToast(
      `Booking ${data.booking.bookingNumber} created!`,
      "success",
    );
    closeAdminVenueBookingModal();

    await loadVenueBookings();
    await loadVenues();
  } catch (error) {
    window.showToast("Network error.", "error");
  }
});

/* =====================================================
   CUSTOMER MANAGEMENT PAGE
===================================================== */
const totalCustomers = document.getElementById("totalCustomers");
const activeCustomers = document.getElementById("activeCustomers");
const foodCustomers = document.getElementById("foodCustomers");
const hotelCustomers = document.getElementById("hotelCustomers");
const venueCustomers = document.getElementById("venueCustomers");

const customerTypeFilter = document.getElementById("customerTypeFilter");
const customerStatusFilter = document.getElementById("customerStatusFilter");
const customerSearch = document.getElementById("customerSearch");

const customersTableBody = document.getElementById("customersTableBody");

const customerDetailsModal = document.getElementById("customerDetailsModal");
const custemorCustomerName = document.getElementById("custemorCustomerName");
const detailCustomerId = document.getElementById("detailCustomerId");
const detailCustomerStatus = document.getElementById("detailCustomerStatus");
const customerCustomerPhone = document.getElementById("customerCustomerPhone");
const detailCustomerEmail = document.getElementById("detailCustomerEmail");
const detailCustomerType = document.getElementById("detailCustomerType");
const detailCustomerActivity = document.getElementById(
  "detailCustomerActivity",
);
const detailCustomerActivities = document.getElementById(
  "detailCustomerActivities",
);
const detailCustomerNotes = document.getElementById("detailCustomerNotes");
const detailCustomerSince = document.getElementById("detailCustomerSince");

const customerDetailsBackdrop = document.getElementById(
  "customerDetailsBackdrop",
);
const customerDetailsClose = document.getElementById("customerDetailsClose");
const customerDetailsCloseBtn = document.getElementById(
  "customerDetailsCloseBtn",
);

let customerCache = [];
function getCustomerTypes(counts) {
  const types = [];
  if (counts.orders > 0) types.push("Food");
  if (counts.roomBookings > 0) types.push("Hotel");
  if (counts.venueBookings > 0) types.push("Venue");
  return types.length > 0 ? types.join(" · ") : "New Customer";
}
function getTotalActivities(counts) {
  return counts.orders + counts.roomBookings + counts.venueBookings;
}

async function loadCustomer() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/customers`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Failed to load customers.", "error");
      return;
    }
    customerCache = data.customers;
    renderCustomer(customerCache);
  } catch (error) {
    window.showToast("Network error , Try again", "error");
  }
}

function renderCustomer(customers) {
  if (!customersTableBody) return;
  customersTableBody.innerHTML = "";

  const noResult = document.getElementById("customerNoResults");
  if (customers.length === 0) {
    noResult.style.display = "block";
  } else {
    noResult.style.display = "none";
  }

  customers.forEach((cust) => {
    const tr = document.createElement("tr");
    tr.dataset.id = cust.id;
    tr.dataset.status = cust.status;

    const typeLabel = getCustomerTypes(cust._count);
    const activityCount = getTotalActivities(cust._count);

    const statusBadge = `${cust.status.toLowerCase()}-badge`;
    const lastSeen = new Date(cust.updatedAt).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const initial = cust.name.charAt(0).toUpperCase();

    tr.innerHTML = `
        <td>
          <div class="customer-info">
            <div class="customer-avatar">${initial}</div>
            <div>
              <strong>${cust.name}</strong>
              <small>${cust.customerCode}</small>
            </div>
          </div>
        </td>
        <td>${cust.phone}</td>
        <td><span style="color: var(--controller-accent); font-weight: 500;">${typeLabel}</span></td>
        <td>${activityCount}</td>
        <td>${lastSeen}</td>
        <td>
          <span class="status-badge ${statusBadge}">
            <span></span>${cust.status}
          </span>
        </td>
        <td>
          <div class="table-actions">
            <button class="table-action view-customer" title="View">
              <i class="bi bi-eye"></i>
            </button>
            <button class="table-action toggle-customer" title="Toggle Status">
              <i class="bi bi-arrow-repeat"></i>
            </button>
          </div>
        </td>
    `;
    customersTableBody.appendChild(tr);
  });
  updateCustomerSummary(customers);
}

function updateCustomerSummary(customers) {
  totalCustomers.textContent = Number(customers.length);
  activeCustomers.textContent = Number(
    customers.filter((c) => c.status === "ACTIVE").length,
  );
  foodCustomers.textContent = customers.filter(
    (c) => c._count.orders > 0,
  ).length;
  hotelCustomers.textContent = customers.filter(
    (c) => c._count.roomBookings > 0,
  ).length;
  venueCustomers.textContent = customers.filter(
    (c) => c._count.venueBookings > 0,
  ).length;
}

if (customersTableBody) {
  customersTableBody.addEventListener("click", async (event) => {
    event.preventDefault();
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.id);
    if (!id) return;
    const customer = customerCache.find((c) => c.id === id);

    if (event.target.closest(".view-customer")) {
      openViewCustomerModal(customer);
    }
    if (event.target.closest(".toggle-customer")) {
      editCustomerStatus(id);
    }
  });
}
function openViewCustomerModal(customer) {
  if (!customer) return;
  const lastSeen = new Date(customer.updatedAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const since = new Date(customer.createdAt).getFullYear();

  custemorCustomerName.textContent = customer.name;
  detailCustomerId.textContent = customer.customerCode;
  detailCustomerStatus.innerHTML = `
    <span class="status-badge ${customer.status.toLowerCase()}-badge">
      <span></span>${customer.status}
    </span>
  `;
  customerCustomerPhone.textContent = customer.phone;
  detailCustomerEmail.textContent = customer.email || "Not Provided";
  detailCustomerType.textContent = getCustomerTypes(customer._count);
  detailCustomerActivity.textContent = lastSeen;
  detailCustomerActivities.textContent = getTotalActivities(customer._count);
  detailCustomerSince.textContent = since;
  detailCustomerNotes.textContent = customer.notes || "Not Provided";

  customerDetailsModal.classList.add("active");
}
function closeViewCustomerModal() {
  customerDetailsModal.classList.remove("active");
}
customerDetailsCloseBtn?.addEventListener("click", closeViewCustomerModal);
customerDetailsClose?.addEventListener("click", closeViewCustomerModal);
customerDetailsBackdrop?.addEventListener("click", closeViewCustomerModal);

async function editCustomerStatus(id) {
  try {
    const response = await fetch(
      `${window.API_BASE_URL}/customers/${id}/status`,
      {
        method: "PATCH",
        credentials: "include",
      },
    );
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message, "error");
      return;
    }
    window.showToast(data.message || "Status Changed", "success");
    await loadCustomer();
  } catch (error) {
    window.showToast("Network Error, Try again", "error");
  }
}

// Filter
function applyCustomerFilters() {
  const search = customerSearch.value.trim().toLowerCase();
  const type = customerTypeFilter.value;
  const status = customerStatusFilter.value.toUpperCase();
  const filtered = customerCache.filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search) ||
      c.phone.includes(search) ||
      c.customerCode.toLowerCase().includes(search);
    const matchStatus = status === "ALL" || c.status === status;

    let matchType = true;
    if (type === "food") matchType = c._count.orders > 0;
    if (type === "hotel") matchType = c._count.roomBookings > 0;
    if (type === "venue") matchType = c._count.venueBookings > 0;

    return matchSearch && matchType && matchStatus;
  });
  renderCustomer(filtered);
}

customerSearch?.addEventListener("input", applyCustomerFilters);
customerTypeFilter?.addEventListener("change", applyCustomerFilters);
customerStatusFilter?.addEventListener("change", applyCustomerFilters);

/* =====================================================
   SETTING MANAGEMENT PAGE
===================================================== */

const settingsNavItems = document.querySelectorAll(".settings-nav-item");
const settingsPanels = document.querySelectorAll(".settings-panel");

settingsNavItems.forEach((item) => {
  item.addEventListener("click", () => {
    const target = item.dataset.settingsTab;
    settingsNavItems.forEach((n) => n.classList.remove("active"));
    settingsPanels.forEach((p) => p.classList.remove("active"));

    item.classList.add("active");
    const panel = document.querySelector(
      `.settings-panel[data-settings-panel="${target}"]`,
    );
    if (panel) panel.classList.add("active");
  });
});

// Load Settings
async function loadSettings() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/settings`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) return;

    const s = data.settings;
    document.getElementById("settingHotelName").value = s.hotelName || "";
    document.getElementById("settingHotelTagline").value = s.tagline || "";
    document.getElementById("settingHotelEmail").value = s.email || "";
    document.getElementById("settingHotelPhone").value = s.phone || "";
    document.getElementById("settingHotelDescription").value =
      s.description || "";
    document.getElementById("settingAddress").value = s.address || "";
    document.getElementById("settingCity").value = s.city || "";
    document.getElementById("settingCountry").value = s.country || "";
    document.getElementById("settingWhatsApp").value = s.whatsapp || "";
    document.getElementById("settingTelegram").value = s.telegram || "";
    document.getElementById("settingMapLink").value = s.mapLink || "";
    document.getElementById("settingMinOrder").value = s.minOrder || 0;
    document.getElementById("settingMaxDeliveryDistance").value =
      s.maxDeliveryDistance || 20;
    document.getElementById("settingCheckInTime").value =
      s.checkInTime || "16:00";
    document.getElementById("settingCheckOutTime").value =
      s.checkOutTime || "10:00";

    document.getElementById("settingAcceptOrders").checked = s.acceptOrders;
    document.getElementById("settingDeliveryOrders").checked = s.deliveryOrders;
    document.getElementById("settingPickupOrders").checked = s.pickupOrders;
    document.getElementById("settingDineInOrders").checked = s.dineInOrders;
    document.getElementById("settingRoomBookings").checked = s.roomBookings;
    document.getElementById("settingVenueBookings").checked = s.venueBookings;

    document.getElementById("settingNotifyFoodOrder").checked =
      s.notifyFoodOrder;
    document.getElementById("settingNotifyRoomBooking").checked =
      s.notifyRoomBooking;
    document.getElementById("settingNotifyVenueBooking").checked =
      s.notifyVenueBooking;
  } catch (error) {
    window.showToast("Failed to load settings.", "error");
  }
}

// Save Settings
document
  .getElementById("saveSettingsBtn")
  ?.addEventListener("click", async () => {
    const body = {
      hotelName: document.getElementById("settingHotelName").value,
      tagline: document.getElementById("settingHotelTagline").value,
      email: document.getElementById("settingHotelEmail").value,
      phone: document.getElementById("settingHotelPhone").value,
      description: document.getElementById("settingHotelDescription").value,
      address: document.getElementById("settingAddress").value,
      city: document.getElementById("settingCity").value,
      country: document.getElementById("settingCountry").value,
      whatsapp: document.getElementById("settingWhatsApp").value,
      telegram: document.getElementById("settingTelegram").value,
      mapLink: document.getElementById("settingMapLink").value,
      minOrder: Number(document.getElementById("settingMinOrder").value),
      maxDeliveryDistance: Number(
        document.getElementById("settingMaxDeliveryDistance").value,
      ),
      checkInTime: document.getElementById("settingCheckInTime").value,
      checkOutTime: document.getElementById("settingCheckOutTime").value,
      acceptOrders: document.getElementById("settingAcceptOrders").checked,
      deliveryOrders: document.getElementById("settingDeliveryOrders").checked,
      pickupOrders: document.getElementById("settingPickupOrders").checked,
      dineInOrders: document.getElementById("settingDineInOrders").checked,
      roomBookings: document.getElementById("settingRoomBookings").checked,
      venueBookings: document.getElementById("settingVenueBookings").checked,

      notifyFoodOrder: document.getElementById("settingNotifyFoodOrder")
        .checked,
      notifyRoomBooking: document.getElementById("settingNotifyRoomBooking")
        .checked,
      notifyVenueBooking: document.getElementById("settingNotifyVenueBooking")
        .checked,
    };

    try {
      const response = await fetch(`${window.API_BASE_URL}/settings`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (data.success) {
        window.showToast("Settings saved successfully.", "success");
      } else {
        window.showToast(data.message, "error");
      }
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });

// Reset Button (just reloads from DB)
document
  .getElementById("resetSettingsBtn")
  ?.addEventListener("click", loadSettings);

/* =====================================================
   PAYMENT METHODS SETTINGS (Inside Settings Page)
===================================================== */
async function loadAdminPaymentMethodsSettings() {
  try {
    const response = await fetch(
      `${window.API_BASE_URL}/payment-methods/admin`,
      {
        credentials: "include",
      },
    );
    const data = await response.json();
    if (!data.success) return;

    const list = document.getElementById("adminPaymentMethodList");
    list.innerHTML = "";

    data.methods.forEach((m) => {
      const isActive = m.status === "ACTIVE";

      const div = document.createElement("div");
      div.className = "settings-option";
      div.innerHTML = `
        <div>
          <strong>${m.label} (${m.code})</strong>
          <span>Account: ${m.accountNumber}</span>
        </div>
        <label class="settings-switch">
          <!-- ✅ Checked if it's active -->
          <input type="checkbox" ${isActive ? "checked" : ""} data-pm-id="${m.id}" class="pm-toggle-input">
          <span></span>
        </label>
      `;
      list.appendChild(div);
    });

    // Wire toggle inputs (this part is correct from our last step)
    list.querySelectorAll(".pm-toggle-input").forEach((input) => {
      input.addEventListener("change", async (e) => {
        const id = e.target.dataset.pmId;
        const newStatus = e.target.checked ? "ACTIVE" : "INACTIVE";

        try {
          const res = await fetch(
            `${window.API_BASE_URL}/payment-methods/${id}/status`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              credentials: "include",
              body: JSON.stringify({ status: newStatus }),
            },
          );
          const resData = await res.json();
          if (resData.success) {
            window.showToast(resData.message, "success");
          } else {
            window.showToast(resData.message, "error");
            e.target.checked = !e.target.checked;
          }
        } catch (err) {
          window.showToast("Network error.", "error");
          e.target.checked = !e.target.checked;
        }
      });
    });
  } catch (error) {
    console.error("Failed to load payment methods");
  }
}

// Add New Payment Method
document
  .getElementById("addPaymentMethodBtn")
  ?.addEventListener("click", async () => {
    const code = document.getElementById("newPmCode").value.trim();
    const label = document.getElementById("newPmLabel").value.trim();
    const accountNumber = document.getElementById("newPmAccount").value.trim();

    if (!code || !label || !accountNumber) {
      return window.showToast("All fields are required.", "error");
    }

    try {
      const response = await fetch(`${window.API_BASE_URL}/payment-methods`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ code, label, accountNumber }),
      });
      const data = await response.json();

      if (data.success) {
        window.showToast("Payment method added.", "success");
        document.getElementById("newPmCode").value = "";
        document.getElementById("newPmLabel").value = "";
        document.getElementById("newPmAccount").value = "";
        loadAdminPaymentMethodsSettings();
      } else {
        window.showToast(data.message, "error");
      }
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });

/* =====================================================
   STAFF MANAGEMENT PAGE 
===================================================== */
const staffTableBody = document.getElementById("staffTableBody");
const totalStaff = document.getElementById("totalStaff");
const adminStaff = document.getElementById("adminStaff");
const chiefStaff = document.getElementById("chiefStaff");
const receptionistStaff = document.getElementById("receptionistStaff");

const staffSearch = document.getElementById("staffSearch");
const staffRoleFilter = document.getElementById("staffRoleFilter");
const staffStatusFilter = document.getElementById("staffStatusFilter");
const staffNoResults = document.getElementById("staffNoResults");

const staffEditModalTitle = document.getElementById("staffEditBackdrop");
const saveStaffText = document.getElementById("saveStaffText");

const addStaffBtn = document.getElementById("addStaffBtn");
let staffCache = [];
let editingStaffId = null;

async function loadStaff() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/staff`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message || "Failed to load staff", "error");
      return;
    }
    staffCache = data.staffs;
    renderStaff(staffCache);
  } catch (error) {
    window.showToast("Network error try again", "error");
  }
}
function renderStaff(staffs) {
  if (!staffTableBody) return;

  totalStaff.textContent = staffs.length;
  adminStaff.textContent = staffs.filter((s) => s.role === "ADMIN").length;
  chiefStaff.textContent = staffs.filter((s) => s.role === "CHIEF").length;
  receptionistStaff.textContent = staffs.filter(
    (s) => s.role === "RECEPTIONIST",
  ).length;

  if (staffs.length === 0) {
    staffTableBody.innerHTML = "";
    staffNoResults.style.display = "block";
    return;
  }
  staffNoResults.style.display = "none";

  staffTableBody.innerHTML = "";
  staffs.forEach((staff) => {
    const tr = document.createElement("tr");
    tr.dataset.id = staff.id;
    tr.dataset.role = staff.role;
    tr.dataset.status = staff.status;
    const roleLabel =
      staff.role === "CHIEF"
        ? "Chief / Chef"
        : staff.role.charAt(0) + staff.role.slice(1).toLowerCase();
    const statusBadge = `${staff.status.toLowerCase()}-badge`;
    tr.innerHTML = `
          <td>
            <div class="staff-info">
              <div class="staff-avatar">
                <i class="bi bi-person"></i>
              </div>
              <div>
                <strong>${staff.name}</strong>
                <small>${staff.staffId}</small>
              </div>
            </div>
          </td>
          <td>${staff.username}</td>
          <td>${roleLabel}</td>
          <td>${staff.phone}</td>
          <td>
            <span class="status-badge ${statusBadge}">
              <span></span>${staff.status}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button
                type="button"
                class="table-action view-staff"
                title="View"
              >
                <i class="bi bi-eye"></i>
              </button>
              <button
                type="button"
                class="table-action edit-staff"
                title="Edit"
              >
                <i class="bi bi-pencil-square"></i>
              </button>
              <button
                type="button"
                class="table-action toggle-staff"
                title="status"
              >
                <i class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </td>
    `;
    staffTableBody.appendChild(tr);
  });
}
const staffDetailsModal = document.getElementById("staffDetailsModal");
const detailStaffAvatar = document.getElementById("detailStaffAvatar");
const detailStaffId = document.getElementById("detailStaffId");
const detailStaffName = document.getElementById("detailStaffName");
const detailStaffUsername = document.getElementById("detailStaffUsername");
const detailStaffRole = document.getElementById("detailStaffRole");
const detailStaffPhone = document.getElementById("detailStaffPhone");
const detailStaffEmail = document.getElementById("detailStaffEmail");
const detailStaffStatus = document.getElementById("detailStaffStatus");

const staffDetailsClose = document.getElementById("staffDetailsClose");
const staffDetailsBackdrop = document.getElementById("staffDetailsBackdrop");
const staffDetailsCloseBtn = document.getElementById("staffDetailsCloseBtn");

const staffStatusModal = document.getElementById("staffStatusModal");
const statusStaffName = document.getElementById("statusStaffName");
const statusStaffId = document.getElementById("statusStaffId");
const newStaffStatus = document.getElementById("newStaffStatus");

const staffStatusBackdrop = document.getElementById("staffStatusBackdrop");
const staffStatusClose = document.getElementById("staffStatusClose");
const staffStatusCancelBtn = document.getElementById("staffStatusCancelBtn");

const saveStaffStatusBtn = document.getElementById("saveStaffStatusBtn");

const staffEditForm = document.getElementById("staffEditForm");

staffDetailsClose.addEventListener("click", closeStaffDetailModal);
staffDetailsBackdrop.addEventListener("click", closeStaffDetailModal);
staffDetailsCloseBtn.addEventListener("click", closeStaffDetailModal);

staffStatusClose.addEventListener("click", closeStaffStatusModal);
staffStatusBackdrop.addEventListener("click", closeStaffStatusModal);
staffStatusCancelBtn.addEventListener("click", closeStaffStatusModal);

if (staffTableBody) {
  staffTableBody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const id = Number(row.dataset.id);

    const staff = staffCache.find((s) => s.id === id);
    if (!staff) return;
    if (event.target.closest(".view-staff")) {
      openStaffDetaiModal(staff);
    }
    if (event.target.closest(".edit-staff")) {
      editingStaffId = id;
      openAddEditStaffModal(staff);
    }
    if (event.target.closest(".toggle-staff")) {
      editingStaffId = id;
      openStaffStatusModal(staff);
    }
  });
}
function openStaffStatusModal(staff) {
  statusStaffName.textContent = staff.name;
  statusStaffId.textContent = staff.staffId;
  newStaffStatus.value = staff.status.toLowerCase();

  staffStatusModal.classList.add("active");
}

saveStaffStatusBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  if (!editingStaffId) return;
  const status = newStaffStatus.value;

  try {
    const response = await fetch(
      `${window.API_BASE_URL}/staff/${editingStaffId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status }),
      },
    );
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message, "error");
      return;
    }
    window.showToast(data.message, "success");
    closeStaffStatusModal();
    await loadStaff();
  } catch (error) {
    window.showToast("Network Error", "error");
  }
});

function closeStaffStatusModal() {
  staffStatusModal.classList.remove("active");
  editingStaffId = null;
}

function openStaffDetaiModal(staff) {
  detailStaffAvatar.textContent = staff.name.charAt(0).toUpperCase();
  detailStaffId.textContent = staff.staffId;
  detailStaffName.textContent = staff.name;
  detailStaffUsername.textContent = staff.username;
  detailStaffRole.textContent = staff.role;
  detailStaffPhone.textContent = staff.phone;
  detailStaffEmail.textContent = staff.email || "Not Provided";
  detailStaffStatus.textContent = staff.status;

  staffDetailsModal.classList.add("active");
}
function closeStaffDetailModal() {
  staffDetailsModal.classList.remove("active");
  editingStaffId = null;
}

const staffEditModal = document.getElementById("staffEditModal");
const editStaffName = document.getElementById("editStaffName");
const editStaffUsername = document.getElementById("editStaffUsername");
const editStaffPhone = document.getElementById("editStaffPhone");
const editStaffEmail = document.getElementById("editStaffEmail");
const editStaffRole = document.getElementById("editStaffRole");
const editStaffStatus = document.getElementById("editStaffStatus");
const editStaffPassword = document.getElementById("editStaffPassword");
const toggleEditStaffPassword = document.getElementById(
  "toggleEditStaffPassword",
);
const editStaffConfirmPassword = document.getElementById(
  "editStaffConfirmPassword",
);
const toggleEditStaffConfirmPassword = document.getElementById(
  "toggleEditStaffConfirmPassword",
);

const staffEditCancelBtn = document.getElementById("staffEditCancelBtn");
const saveStaffBtn = document.getElementById("saveStaffBtn");
const staffEditClose = document.getElementById("staffEditClose");
const staffEditBackdrop = document.getElementById("staffEditBackdrop");

addStaffBtn?.addEventListener("click", () => {
  editingStaffId = null;
  openAddEditStaffModal();
});

function openAddEditStaffModal(staff = null) {
  if (editingStaffId === null) {
    staffEditForm.reset();
    editStaffUsername.disabled = false;
    staffEditModalTitle.textContent = "Add Staff";
    saveStaffText.textContent = "Save Staff";
    editStaffPassword.placeholder = "Enter Strong Password";
  } else {
    editStaffName.value = staff.name;
    editStaffUsername.disabled = true;
    editStaffPhone.value = staff.phone;
    editStaffEmail.value = staff.email || "";
    editStaffRole.value = staff.role.toLowerCase();
    editStaffStatus.value = staff.status.toLowerCase();
    editStaffPassword.value = "";
    editStaffConfirmPassword.value = "";
    staffEditModalTitle.textContent = "Edit Staff";
    saveStaffText.textContent = "Update Staff";
    editStaffPassword.placeholder = "Leave empty to keep current password.";
  }
  staffEditModal.classList.add("active");
}
function closeAddEditStaffModal() {
  staffEditModal.classList.remove("active");
  editingStaffId = null;
}
staffEditCancelBtn?.addEventListener("click", closeAddEditStaffModal);
staffEditClose?.addEventListener("click", closeAddEditStaffModal);
staffEditBackdrop?.addEventListener("click", closeAddEditStaffModal);

staffEditForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = editStaffName.value.trim();
  const username = editStaffUsername.value.trim();
  const phone = editStaffPhone.value.trim();
  const email = editStaffEmail.value.trim();
  const role = editStaffRole.value.toUpperCase();
  const status = editStaffStatus.value.toUpperCase();
  const password = editStaffPassword.value;
  const confirmPassword = editStaffConfirmPassword.value;
  const allowedRole = ["ADMIN", "CHIEF", "RECEPTIONIST"];
  const allowedStatus = ["ACTIVE", "INACTIVE"];

  if (!name || !phone || !role || !status) {
    window.showToast("Fill all required fields.", "error");
    return;
  }
  if (password !== confirmPassword) {
    window.showToast("Passwords donot match.", "error");
    return;
  }
  if (!allowedRole.includes(role)) {
    window.showToast("Invalid Role", "error");
    return;
  }
  if (!allowedStatus.includes(status)) {
    window.showToast("Invalid Status", "error");
    return;
  }
  if (!editingStaffId && !password) {
    return window.showToast("Password is required for new staff.", "error");
  }

  const body = { name, phone, email, role, status };
  if (password) body.password = password;
  if (!editingStaffId) body.username = username;

  const method = editingStaffId ? "PATCH" : "POST";
  const url = editingStaffId
    ? `${window.API_BASE_URL}/staff/${editingStaffId}`
    : `${window.API_BASE_URL}/staff`;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      if (data.errors && data.errors.length > 0) {
        // Show the first error (or join them together)
        const errorMsg = data.errors.map((err) => err.message).join(" | ");
        window.showToast(errorMsg, "error");
      } else {
        window.showToast(data.message, "error");
      }
      return;
    }
    window.showToast(data.message, "success");
    closeAddEditStaffModal();
    await loadStaff();
  } catch (error) {
    window.showToast("Network error", "error");
  }
});

/* PASSWORD TOGGLE LOGIC */
function setupPasswordToggle(toggleBtnId, inputId) {
  const toggleBtn = document.getElementById(toggleBtnId);
  const input = document.getElementById(inputId);

  if (toggleBtn && input) {
    toggleBtn.addEventListener("click", () => {
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";

      const icon = toggleBtn.querySelector("i");
      if (icon) {
        icon.className = isPassword ? "bi bi-eye-slash" : "bi bi-eye";
      }
    });
  }
}

setupPasswordToggle("toggleEditStaffPassword", "editStaffPassword");
setupPasswordToggle(
  "toggleEditStaffConfirmPassword",
  "editStaffConfirmPassword",
);

// filter
staffStatusFilter.addEventListener("change", applyStaffFilters);
staffSearch.addEventListener("input", applyStaffFilters);
staffRoleFilter.addEventListener("change", applyStaffFilters);

function applyStaffFilters() {
  const search = staffSearch.value.trim().toLowerCase();
  const status = staffStatusFilter.value.toUpperCase();
  const role = staffRoleFilter.value.toUpperCase();
  const filtered = staffCache.filter((s) => {
    const searchMatch =
      "" ||
      s.name.toLowerCase().includes(search) ||
      s.username.toLowerCase().includes(search) ||
      s.phone.includes(search);
    const statusMatch = status === "ALL" || s.status === status;
    const roleMatch = role === "ALL" || s.role === role;

    return searchMatch && statusMatch && roleMatch;
  });
  renderStaff(filtered);
}

/* =====================================================
   REPORT MANAGEMENT MODULE
===================================================== */
const reportPeriod = document.getElementById("reportPeriod");
const reportStartDate = document.getElementById("reportStartDate");
const reportEndDate = document.getElementById("reportEndDate");
const customReportStartField = document.getElementById(
  "customReportStartField",
);
const customReportEndField = document.getElementById("customReportEndField");
const reportPeriodText = document.getElementById("reportPeriodText");

function getDateRange(period) {
  const now = new Date();
  let start,
    end = now;

  switch (period) {
    case "today":
      start = new Date(now.setHours(0, 0, 0, 0));
      break;
    case "week":
      const day = now.getDay() || 7;
      if (day !== 1) now.setHours(-24 * (day - 1));
      start = new Date(now.setHours(0, 0, 0, 0));
      end = new Date();
      break;
    case "month":
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      break;
    case "year":
      start = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      break;
    case "custom":
      start = new Date(reportStartDate.value);
      end = new Date(reportEndDate.value);
      break;
  }
  return { start: start.toISOString(), end: end.toISOString() };
}

async function loadReport() {
  const period = reportPeriod.value;

  if (period === "custom") {
    customReportStartField.classList.add("show");
    customReportEndField.classList.add("show");
    if (!reportStartDate.value || !reportEndDate.value) return; // Wait for dates
  } else {
    customReportStartField.classList.remove("show");
    customReportEndField.classList.remove("show");
  }

  const { start, end } = getDateRange(period);

  // Update UI text
  reportPeriodText.textContent = `${new Date(start).toLocaleDateString()} - ${new Date(end).toLocaleDateString()}`;

  try {
    const response = await fetch(
      `${window.API_BASE_URL}/reports?startDate=${start}&endDate=${end}`,
      {
        credentials: "include",
      },
    );
    const data = await response.json();
    if (!data.success || !response.ok)
      return window.showToast(data.message, "error");

    renderReports(data.reports);
  } catch (error) {
    window.showToast("Failed to load reports.", "error");
  }
}

function renderReports(r) {
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const money = (val) => `ETB ${Number(val).toLocaleString()}`;

  // Revenue
  setText("reportTotalRevenue", money(r.totalRevenue));
  setText("reportFoodRevenue", money(r.foodRev));
  setText("reportRoomRevenue", money(r.roomRev));
  setText("reportVenueRevenue", money(r.venueRev));

  // Orders
  setText("reportTotalOrders", r.totalOrders);
  setText("reportCompletedOrders", r.completedOrders);
  setText("reportCancelledOrders", r.cancelledOrders);
  setText("reportProcessingOrders", r.processingOrders);
  setText("reportFoodOrdersRevenue", money(r.foodRev));

  setText("reportDeliveryOrders", r.deliveryOrders);
  setText("reportPickupOrders", r.pickupOrders);
  setText("reportDineInOrders", r.dineInOrders);
  // Top Foods
  const topFoodsContainer = document.getElementById("reportTopFoods");
  if (topFoodsContainer) {
    topFoodsContainer.innerHTML = "";
    if (!r.topFoods || r.topFoods.length === 0) {
      topFoodsContainer.innerHTML = `<div class="report-list-row"><span>No data available</span><strong>0</strong></div>`;
    } else {
      r.topFoods.forEach((food) => {
        topFoodsContainer.innerHTML += `
          <div class="report-list-row">
            <span>${food.foodName}</span>
            <strong>${food._sum.quantity} sold</strong>
          </div>
        `;
      });
    }
  }

  // Bookings
  setText("reportTotalBookings", r.totalRoomB);
  setText("reportConfirmedBookings", r.confirmedRoomB);
  setText("reportCancelledBookings", r.cancelledRoomB);
  setText("reportCheckedInBookings", r.checkedInRoomB);
  setText("reportCheckedOutBookings", r.checkedOutRoomB);
  setText("reportBookingRevenue", money(r.roomRev));

  // Room Types (Dynamic)
  const rtBody = document.getElementById("reportRoomTypeBody");
  if (rtBody) {
    rtBody.innerHTML = "";
    let totalBooked = 0;
    let totalCancelled = 0;
    let totalRevenue = 0;

    // Loop through the dynamic object from the backend
    Object.keys(r.roomTypeStats).forEach((type) => {
      const data = r.roomTypeStats[type];
      totalBooked += data.booked;
      totalCancelled += data.cancelled;
      totalRevenue += data.revenue;

      rtBody.innerHTML += `
        <tr>
          <td>${type}</td>
          <td>${data.booked}</td>
          <td>${data.cancelled}</td>
          <td>ETB ${Number(data.revenue).toLocaleString()}</td>
        </tr>
      `;
    });

    // Add the Total row at the bottom
    rtBody.innerHTML += `
      <tr>
        <td><strong>Total</strong></td>
        <td><strong>${totalBooked}</strong></td>
        <td><strong>${totalCancelled}</strong></td>
        <td><strong>ETB ${Number(totalRevenue).toLocaleString()}</strong></td>
      </tr>
    `;
  }

  // Events
  setText("reportTotalEvents", r.totalEvents);
  setText("reportConfirmedEvents", r.confirmedEvents);
  setText("reportCancelledEvents", r.cancelledEvents);
  setText("reportCompletedEvents", r.completedEvents);
  setText("reportEventRevenue", money(r.venueRev));
  setText("reportConferenceEvents", r.conferenceEvents);
  setText("reportWeddingEvents", r.weddingEvents);
}

// Listeners
reportPeriod?.addEventListener("change", loadReport);
reportStartDate?.addEventListener("change", loadReport);
reportEndDate?.addEventListener("change", loadReport);

// document.getElementById("printReportBtn")?.addEventListener("click", () => {
//   window.print();
// });

//  PRINT FOR ALL

function printModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  // Save original parent
  const originalParent = modal.parentNode;

  // Move to body root
  document.body.appendChild(modal);

  // Small timeout to let the browser update the DOM before printing
  setTimeout(() => {
    window.print();

    // Move it back after printing is done
    setTimeout(() => {
      originalParent.appendChild(modal);
    }, 100);
  }, 50);
}

document
  .getElementById("orderPrintBtn")
  ?.addEventListener("click", () => printModal("orderModal"));
document
  .getElementById("bookingDetailsPrintBtn")
  ?.addEventListener("click", () => printModal("bookingDetailsModal"));
document
  .getElementById("venueDetailsPrintBtn")
  ?.addEventListener("click", () => printModal("venueBookingDetailsModal"));
document
  .getElementById("printReportBtn")
  ?.addEventListener("click", () => window.print());

/* =====================================================
   MESSAGES MODULE
===================================================== */
const messagesTableBody = document.getElementById("messagesTableBody");
const messageSearch = document.getElementById("messageSearch");
const messageStatusFilter = document.getElementById("messageStatusFilter");
const messageNoResults = document.getElementById("messageNoResults");
let messagesCache = [];

async function loadMessages() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/message`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success) return window.showToast(data.message, "error");

    messagesCache = data.messages;
    renderMessages(messagesCache);
    updateMessageSummary(messagesCache);
  } catch (error) {
    window.showToast("Failed to load messages.", "error");
  }
}

function renderMessages(messages) {
  if (!messagesTableBody) return;
  messagesTableBody.innerHTML = "";

  if (messages.length === 0) {
    messageNoResults.style.display = "block";
    return;
  }
  messageNoResults.style.display = "none";

  messages.forEach((msg) => {
    const tr = document.createElement("tr");
    const date = new Date(msg.createdAt).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const statusClass = msg.status.toLowerCase() + "-badge";
    const isRead = msg.status !== "UNREAD";
    const rowClass = isRead ? "read-row" : "unread-row";
    tr.className = rowClass;

    tr.innerHTML = `
      <td>${msg.name}</td>
      <td>${msg.phone}</td>
      <td>${msg.subject || "(No Subject)"}</td>
      <td>${date}</td>
      <td><span class="status-badge ${statusClass}">${msg.status}</span></td>
      <td>
        <div class="table-actions">
          <button class="table-action view-message" data-id="${msg.id}"><i class="bi bi-eye"></i></button>
        </div>
      </td>
    `;
    messagesTableBody.appendChild(tr);
  });
}

function updateMessageSummary(messages) {
  document.getElementById("totalMessages").textContent = messages.length;
  document.getElementById("unreadMessages").textContent = messages.filter(
    (m) => m.status === "UNREAD",
  ).length;
  document.getElementById("repliedMessages").textContent = messages.filter(
    (m) => m.status === "REPLIED",
  ).length;
}

// Open Details Modal
messagesTableBody?.addEventListener("click", (e) => {
  const btn = e.target.closest(".view-message");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const msg = messagesCache.find((m) => m.id === id);
  if (!msg) return;

  document.getElementById("msgDetailName").textContent = msg.name;
  document.getElementById("msgDetailPhone").textContent = msg.phone;
  document.getElementById("msgDetailEmail").textContent =
    msg.email || "No email provided";
  document.getElementById("msgDetailDate").textContent = new Date(
    msg.createdAt,
  ).toLocaleString();
  document.getElementById("msgDetailSubject").textContent =
    msg.subject || "(No Subject)";
  document.getElementById("msgDetailMessage").textContent = msg.message;

  document.getElementById("messageModal").classList.add("active");

  if (msg.status === "UNREAD") {
    markMessageRead(id);
  }
});

// Close Modal
document.getElementById("messageModalClose")?.addEventListener("click", () => {
  document.getElementById("messageModal").classList.remove("active");
});
document.getElementById("messageBackdrop")?.addEventListener("click", () => {
  document.getElementById("messageModal").classList.remove("active");
});

// Mark as Read
async function markMessageRead(id) {
  try {
    await fetch(`${window.API_BASE_URL}/message/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status: "READ" }),
    });
    loadNotifications();
    loadMessages();
  } catch (err) {}
}

document.getElementById("msgReplyBtn")?.addEventListener("click", async () => {
  const email = document.getElementById("msgDetailEmail").textContent;
  const subject = document.getElementById("msgDetailSubject").textContent;

  if (email && email !== "No email provided") {
    window.location.href = `mailto:${email}?subject=Re: ${subject}`;

    const name = document.getElementById("msgDetailName").textContent;
    const msg = messagesCache.find((m) => m.name === name);

    if (msg) {
      try {
        await fetch(`${window.API_BASE_URL}/message/${msg.id}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: "REPLIED" }),
        });

        setTimeout(() => {
          document.getElementById("messageModal").classList.remove("active");
        }, 1000);
        loadMessages();
        window.showToast("Marked as Replied.", "success");
      } catch (err) {}
    }
  } else {
    window.showToast("No email address available for this sender.", "error");
  }
});

// Filters
function applyMessageFilters() {
  const search = messageSearch.value.trim().toLowerCase();
  const status = messageStatusFilter.value;

  const filtered = messagesCache.filter((m) => {
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search) ||
      m.phone.includes(search) ||
      (m.subject && m.subject.toLowerCase().includes(search));
    const matchStatus = status === "all" || m.status === status;
    return matchSearch && matchStatus;
  });
  renderMessages(filtered);
}

messageSearch?.addEventListener("input", applyMessageFilters);
messageStatusFilter?.addEventListener("change", applyMessageFilters);

document.addEventListener("DOMContentLoaded", () => {
  const staff = JSON.parse(localStorage.getItem("berekah_staff"));
  if (staff && staff.role === "ADMIN") {
    loadDashboard();
  }
  if (staff && staff.role === "RECEPTIONIST") {
    loadDashboard();
  }
});

/* =====================================================
   FACTORY RESET LOGIC
===================================================== */
const factoryResetBtn = document.getElementById("factoryResetBtn");
const resetWarningModal = document.getElementById("resetWarningModal");
const resetPasswordInput = document.getElementById("resetPasswordInput");
const resetConfirmInput = document.getElementById("resetConfirmInput");
const resetExecuteBtn = document.getElementById("resetExecuteBtn");
const resetCancelBtn = document.getElementById("resetCancelBtn");

// 1. Open Modal
factoryResetBtn?.addEventListener("click", () => {
  resetWarningModal.classList.add("active");
  resetPasswordInput.value = "";
  resetConfirmInput.value = "";
  resetExecuteBtn.disabled = true;
});

// 2. Close Modal
resetCancelBtn?.addEventListener("click", () => {
  resetWarningModal.classList.remove("active");
});

// 3. Enable button only if "DELETE" is typed
resetConfirmInput?.addEventListener("input", (e) => {
  const isDeleteTyped = e.target.value.trim().toUpperCase() === "DELETE";
  const hasPassword = resetPasswordInput.value.trim().length > 0;
  resetExecuteBtn.disabled = !(isDeleteTyped && hasPassword);
});

resetPasswordInput?.addEventListener("input", () => {
  const isDeleteTyped =
    resetConfirmInput.value.trim().toUpperCase() === "DELETE";
  const hasPassword = resetPasswordInput.value.trim().length > 0;
  resetExecuteBtn.disabled = !(isDeleteTyped && hasPassword);
});

// 4. Execute Reset
resetExecuteBtn?.addEventListener("click", async () => {
  const password = resetPasswordInput.value.trim();

  // Change button text to show loading
  const originalText = resetExecuteBtn.innerHTML;
  resetExecuteBtn.innerHTML = "Resetting system...";
  resetExecuteBtn.disabled = true;

  try {
    const response = await fetch(`${window.API_BASE_URL}/settings/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (!data.success || !response.ok) {
      window.showToast(data.message || "Failed to reset system.", "error");
      resetExecuteBtn.innerHTML = originalText;
      resetExecuteBtn.disabled = false;
      return;
    }

    // Success
    resetWarningModal.classList.remove("active");
    window.showToast("System reset successfully. Logging out...", "success");

    // Log out after 2 seconds
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  } catch (error) {
    window.showToast("Network error.", "error");
    resetExecuteBtn.innerHTML = originalText;
    resetExecuteBtn.disabled = false;
  }
});
// Initialize
// ---- Start ----
loadNotifications();
loadAdminPaymentMethods();
loadAdminPaymentMethodsSettings();
loadCategory();
