window.publicSettings = null;

// Navbar Management
document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("mainNavbar");
  const navbarToggle = document.getElementById("navbarToggle");
  const navbarMenu = document.getElementById("navbarMenu");

  const navLinks = document.querySelectorAll(".berekah-navbar .nav-link");

  /* ================================================
       MOBILE MENU TOGGLE
    ================================================ */

  navbarToggle.addEventListener("click", () => {
    const isOpen = navbarMenu.classList.toggle("show");

    navbarToggle.setAttribute("aria-expanded", isOpen);

    const icon = navbarToggle.querySelector("i");

    if (isOpen) {
      icon.classList.remove("bi-list");
      icon.classList.add("bi-x-lg");
    } else {
      icon.classList.remove("bi-x-lg");
      icon.classList.add("bi-list");
    }
  });

  /* ================================================
       CLOSE MENU WHEN NAV LINK IS CLICKED
    ================================================ */

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => {
        item.classList.remove("active");
      });

      link.classList.add("active");
      navbarMenu.classList.remove("show");
      navbarToggle.setAttribute("aria-expanded", "false");
      const icon = navbarToggle.querySelector("i");
      icon.classList.remove("bi-x-lg");
      icon.classList.add("bi-list");
    });
  });

  /* ================================================
       NAVBAR SCROLL EFFECT
    ================================================ */

  function handleNavbarScroll() {
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleNavbarScroll);

  handleNavbarScroll();
});

/* =====================================================
   BEREKAH HOTEL
   HERO SLIDER
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const heroSlides = document.querySelectorAll(".hero-slide");
  const heroDots = document.querySelectorAll(".hero-dot");
  const heroPrev = document.getElementById("heroPrev");
  const heroNext = document.getElementById("heroNext");
  /* If hero does not exist, stop */

  if (!heroSlides.length) return;

  let currentSlide = 0;
  let slideTimer;
  const slideDuration = 6000;
  /* =================================================
       SHOW SLIDE
    ================================================= */
  function showSlide(index) {
    /* Handle circular navigation*/
    if (index >= heroSlides.length) {
      index = 0;
    }
    if (index < 0) {
      index = heroSlides.length - 1;
    }
    currentSlide = index;
    /* Remove active from all slides */
    heroSlides.forEach((slide) => {
      slide.classList.remove("active");
    });
    /* Remove active from all dots */
    heroDots.forEach((dot) => {
      dot.classList.remove("active");
    });

    /* Activate selected slide */
    heroSlides[currentSlide].classList.add("active");

    /* Activate selected dot */
    if (heroDots[currentSlide]) {
      heroDots[currentSlide].classList.add("active");
    }
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
    restartTimer();
  }

  function previousSlide() {
    showSlide(currentSlide - 1);
    restartTimer();
  }

  function startTimer() {
    slideTimer = setInterval(() => {
      showSlide(currentSlide + 1);
    }, slideDuration);
  }

  function restartTimer() {
    clearInterval(slideTimer);
    startTimer();
  }

  if (heroNext) {
    heroNext.addEventListener("click", () => {
      nextSlide();
    });
  }

  if (heroPrev) {
    heroPrev.addEventListener("click", () => {
      previousSlide();
    });
  }

  heroDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const slideIndex = Number(dot.dataset.slide);
      showSlide(slideIndex);
      restartTimer();
    });
  });

  /* =================================================
       PAUSE WHILE MOUSE IS OVER HERO
    ================================================= */

  const heroSection = document.querySelector(".hero-section");
  if (heroSection) {
    heroSection.addEventListener("mouseenter", () => {
      clearInterval(slideTimer);
    });
    heroSection.addEventListener("mouseleave", () => {
      restartTimer();
    });
  }

  showSlide(0);
  startTimer();
});

/* =====================================================
   ABOUT SECTION REVEAL
===================================================== */
const aboutSection = document.querySelector(".about-section");
if (aboutSection) {
  const aboutItems = aboutSection.querySelectorAll(
    ".about-image-wrapper, .about-content",
  );
  aboutItems.forEach((item) => {
    item.style.opacity = "0";
    item.style.transform = "translateY(30px)";
    item.style.transition = "opacity 0.8s ease, transform 0.8s ease";
  });
  const aboutObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          aboutItems.forEach((item, index) => {
            setTimeout(() => {
              item.style.opacity = "1";
              item.style.transform = "translateY(0)";
            }, index * 180);
          });
          aboutObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
    },
  );
  aboutObserver.observe(aboutSection);
}

/* =====================================================
   SHOPPING CART
===================================================== */
let cart = [];

const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const cartClose = document.getElementById("cartClose");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartTotal = document.getElementById("cartTotal");
const cartBrowseBtn = document.getElementById("cartBrowseBtn");
const cartCheckoutBtn = document.getElementById("cartCheckoutBtn");
const addCartButtons = document.querySelectorAll(".add-cart-btn");

function openCart() {
  cartDrawer.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("active");
  document.body.style.overflow = "";
}

cartClose.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("active")) {
    closeCart();
  }
});

function showAddedState(button) {
  const originalHTML = button.innerHTML;
  button.classList.add("added");
  button.innerHTML = '<i class="bi bi-check-lg"></i><span>Added</span>';

  setTimeout(() => {
    button.classList.remove("added");
    button.innerHTML = originalHTML;
  }, 2000);
}
const cartToast = document.getElementById("cartToast");
let cartToastTimer;

function showCartToast() {
  if (!cartToast) return;

  clearTimeout(cartToastTimer);
  cartToast.classList.add("show");

  cartToastTimer = setTimeout(() => {
    cartToast.classList.remove("show");
  }, 5000);
}

/* =====================================================
   UPDATE CART
===================================================== */
function updateCart() {
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    cartEmpty.style.display = "flex";
    cartFooter.style.display = "none";
    updateCartCount();
    updateCheckout();
    return;
  }

  cartEmpty.style.display = "none";
  cartFooter.style.display = "block";

  cart.forEach((item, index) => {
    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";

    cartItem.innerHTML = `
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.product}">
      </div>
      <div class="cart-item-info">
        <h4 class="cart-item-name">${item.product}</h4>
        <div class="cart-item-price">ETB ${item.price.toLocaleString()}</div>
        <div class="cart-item-controls">
          <div class="cart-quantity">
            <button type="button" data-action="decrease" data-index="${index}">
              <i class="bi bi-dash"></i>
            </button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" data-index="${index}">
              <i class="bi bi-plus"></i>
            </button>
          </div>
          <span class="cart-item-total">
            ETB ${(item.price * item.quantity).toLocaleString()}
          </span>
        </div>
      </div>
      <button class="cart-remove" type="button" data-action="remove" data-index="${index}" aria-label="Remove item">
        <i class="bi bi-trash3"></i>
      </button>
    `;

    cartItems.appendChild(cartItem);
  });

  updateCartTotals();
  updateCartCount();
  updateCheckout();
}

/* =====================================================
   CART ITEM ACTIONS
===================================================== */
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (action === "increase") {
    cart[index].quantity++;
  }

  if (action === "decrease") {
    cart[index].quantity--;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }

  if (action === "remove") {
    cart.splice(index, 1);
  }

  updateCart();
});

/* =====================================================
   CART TOTALS
===================================================== */
function updateCartTotals() {
  const subtotal = cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

  cartSubtotal.textContent = `ETB ${subtotal.toLocaleString()}`;
  cartTotal.textContent = `ETB ${subtotal.toLocaleString()}`;
}

/* =====================================================
   NAVBAR CART COUNT
===================================================== */
function updateCartCount() {
  const count = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  const cartCountElements = document.querySelectorAll(
    "#cartCount, .cart-count",
  );
  cartCountElements.forEach((element) => {
    element.textContent = count;
    element.classList.toggle("show", count > 0);
  });
}
/* =====================================================
   CART BUTTONS IN NAVBAR
===================================================== */
const cartButton = document.getElementById("cartButton");
if (cartButton) {
  cartButton.addEventListener("click", (event) => {
    event.preventDefault();
    openCart();
  });
}

/* =====================================================
   BROWSE CART
===================================================== */
cartBrowseBtn.addEventListener("click", () => {
  closeCart();
  const menuSection = document.getElementById("menu");
  if (menuSection) {
    setTimeout(() => {
      menuSection.scrollIntoView({
        behavior: "smooth",
      });
    }, 300);
  }
});
const checkoutSection = document.getElementById("checkout");

/* =====================================================
   CHECKOUT BUTTON
===================================================== */
cartCheckoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  if (!window.publicSettings) {
    window.showToast("Please wait, loading settings...", "error");
    return;
  }
  if (
    window.publicSettings.minOrder > 0 &&
    subtotal < Number(window.publicSettings.minOrder)
  ) {
    window.showToast(
      `Minimum order is ETB ${window.publicSettings.minOrder}`,
      "error",
    );
    return;
  }

  // ✅ Check if orders are completely disabled
  if (window.publicSettings.acceptOrders === false) {
    window.showToast("We are currently not accepting orders.", "error");
    return;
  }

  checkoutSection.style.display = "block";
  if (checkoutSection) {
    closeCart();
    setTimeout(() => {
      checkoutSection.scrollIntoView({
        behavior: "smooth",
      });
    }, 300);
  } else {
    alert("Checkout section will be available soon.");
  }
});
document.getElementById("deliveryDistance")?.addEventListener("change", () => {
  validateDeliveryDistance();
});
function validateDeliveryDistance() {
  const orderType = document.querySelector(
    'input[name="orderType"]:checked',
  )?.value;

  // Only check if it's a delivery order
  if (orderType !== "delivery") return true;

  const distanceSelect = document.getElementById("deliveryDistance");
  const selectedOption = distanceSelect.options[distanceSelect.selectedIndex];
  const selectedKm = Number(selectedOption.dataset.km);
  const maxAllowedKm = Number(window.publicSettings?.maxDeliveryDistance) || 20;

  // If the selected distance is greater than the max allowed
  if (selectedKm > maxAllowedKm) {
    window.showToast(
      `We only deliver up to ${maxAllowedKm} km. Please select a closer distance.`,
      "error",
    );
    return false;
  }

  return true;
}

/* =====================================================
   MENU SECTION
===================================================== */

/* =====================================================
   Menu Rendering from DB
===================================================== */

let menuCache = [];
const menuFilter = document.getElementById("menuFilter");
const menuGrid = document.getElementById("menuGrid");

async function loadMenu() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/foods`);
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message, "error");
      return;
    }
    menuCache = data.foods;
    renderMenu(data.foods);
  } catch (error) {
    window.showToast("Failed to load Menu, please refresh it", "error");
  }
}

function renderMenu(menus) {
  if (!menuGrid) return;

  menuGrid.innerHTML = "";
  menus.forEach((menu) => {
    const div = document.createElement("div");
    div.className = "col-xl-3 col-lg-4 col-md-6 menu-item";
    div.dataset.category = menu.category?.slug;
    const imageHtml = menu.image
      ? `<img src="${menu.image}" alt="${menu.name}" />`
      : `<div style="height:100%; display:flex; align-items:center; justify-content:center; background:#222;"><i class="bi bi-egg-fried" style="font-size:3rem;color:#555;"></i></div>`;

    div.innerHTML = `
            <div class="food-card">
              <div class="food-image">
                ${imageHtml}
                <span class="food-category">${menu.category.label}</span>
                <button
                  class="food-favorite"
                  type="button"
                  aria-label="Add to favorites"
                >
                  <i class="bi bi-heart"></i>
                </button>
              </div>
              <div class="food-info">
                <h3 class="food-name">${menu.name}</h3>
                <p class="food-description">
                  ${menu.description || ""}
                </p>
                <div class="food-bottom">
                  <div class="food-price"><span>ETB</span> ${Number(menu.price).toLocaleString()}</div>
                  <button
                    class="add-cart-btn"
                    type="button"
                    data-id="${menu.id}"
                    data-product="${menu.name}"
                    data-price="${menu.price}"
                  >
                    <i class="bi bi-plus-lg"></i>
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>`;

    menuGrid.appendChild(div);
  });
}

async function loadMenuCategoryFilter() {
  if (!menuFilter) return;
  try {
    const response = await fetch(`${window.API_BASE_URL}/categories`);
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message, "error");
      return;
    }
    const menuCategories = data.categories;
    menuFilter.innerHTML = `<button class="menu-filter-btn active" type="button"
            data-category="all" >
            All
          </button>`;
    menuCategories.forEach((categ) => {
      const button = document.createElement("button");
      button.className = "menu-filter-btn";
      button.setAttribute("type", "button");
      button.dataset.category = categ.slug;
      button.innerHTML = categ.label;

      menuFilter.appendChild(button);
    });
  } catch (error) {
    window.showToast("Failed to Load Category, please Refresh it", "error");
  }
}

// 4.  Category Filted Menu display (Event Delegation)
if (menuFilter) {
  menuFilter.addEventListener("click", (event) => {
    const btn = event.target.closest(".menu-filter-btn");
    if (!btn) return;

    // Update active state
    document
      .querySelectorAll(".menu-filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const category = btn.dataset.category;

    // Show/Hide food cards
    document.querySelectorAll(".menu-item").forEach((item) => {
      if (category === "all" || item.dataset.category === category) {
        item.classList.remove("hidden");
      } else {
        item.classList.add("hidden");
      }
    });
  });
}

/* =====================================================
   5. Add to Cart (Event Delegation)
===================================================== */

if (menuGrid) {
  menuGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".add-cart-btn");
    if (!button) return;

    const product = button.dataset.product;
    const price = Number(button.dataset.price);
    const foodId = Number(button.dataset.id);

    // Find the image from the card
    const card = button.closest(".food-card");
    const image = card.querySelector(".food-image img")?.src || "";

    const existingItem = cart.find((item) => item.product === product);
    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({ foodId, product, price, image, quantity: 1 });
    }

    updateCart();
    showAddedState(button);
    showCartToast();
  });
}

/* ==================== CHECKOUT FORM FOR FOOD ==================== */

const checkoutForm = document.getElementById("checkoutForm");
const checkoutSummaryItems = document.getElementById("checkoutSummaryItems");
const checkoutSummaryBottom = document.getElementById("checkoutSummaryBottom");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutDelivery = document.getElementById("checkoutDelivery");
const checkoutTotal = document.getElementById("checkoutTotal");

const deliveryAddressField = document.getElementById("deliveryAddressField");
const deliveryDistanceField = document.getElementById("deliveryDistanceField");
const deliveryDistance = document.getElementById("deliveryDistance");
const tableRoomField = document.getElementById("tableRoomField");
const deliveryAddress = document.getElementById("deliveryAddress");
const tableRoomNumber = document.getElementById("tableRoomNumber");
function getDeliveryFee() {
  const orderType = document.querySelector(
    'input[name="orderType"]:checked',
  )?.value;
  if (orderType !== "delivery") {
    return 0;
  }
  return Number(deliveryDistance?.value || 150);
}
function bindCheckoutBrowseButton() {
  const browseButton = document.getElementById("checkoutBrowseMenu");
  if (!browseButton) return;
  browseButton.addEventListener("click", () => {
    const menuSection = document.getElementById("menu");
    if (menuSection) {
      menuSection.scrollIntoView({
        behavior: "smooth",
      });
    }
  });
}
function updateCheckout() {
  if (!checkoutSummaryItems) return;
  if (cart.length === 0) {
    checkoutSummaryItems.innerHTML = `
        <div class="checkout-summary-empty">
            <i class="bi bi-bag-x"></i>
            <h4>Your cart is empty</h4>
            <p>Add some delicious food from our menu.</p>
            <button type="button" id="checkoutBrowseMenu">
                Browse Menu
                <i class="bi bi-arrow-down"></i>
            </button>
        </div>
    `;
    if (checkoutSummaryBottom) {
      checkoutSummaryBottom.style.display = "none";
    }
    bindCheckoutBrowseButton();
    return;
  }
  checkoutSummaryItems.innerHTML = "";
  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    const summaryItem = document.createElement("div");
    summaryItem.className = "checkout-summary-item";
    summaryItem.innerHTML = `
        <div class="checkout-summary-image">
            <img src="${item.image}" alt="${item.product}">
        </div>
        <div class="checkout-summary-info">
            <h4>${item.product}</h4>
            <span>${item.quantity} × ETB ${item.price.toLocaleString()}</span>
        </div>
        <strong>
            ETB ${itemTotal.toLocaleString()}
        </strong>
    `;

    checkoutSummaryItems.appendChild(summaryItem);
  });
  if (checkoutSummaryBottom) {
    checkoutSummaryBottom.style.display = "block";
  }
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;
  if (checkoutSubtotal) {
    checkoutSubtotal.textContent = `ETB ${subtotal.toLocaleString()}`;
  }
  if (checkoutDelivery) {
    checkoutDelivery.textContent = `ETB ${deliveryFee.toLocaleString()}`;
  }
  if (checkoutTotal) {
    checkoutTotal.textContent = `ETB ${total.toLocaleString()}`;
  }
  bindCheckoutBrowseButton();
}
function updateOrderTypeFields() {
  const orderType = document.querySelector(
    'input[name="orderType"]:checked',
  )?.value;
  if (!orderType) return;
  if (orderType === "delivery") {
    if (deliveryAddressField) {
      deliveryAddressField.style.display = "block";
    }
    if (deliveryDistanceField) {
      deliveryDistanceField.style.display = "block";
    }
    if (tableRoomField) {
      tableRoomField.style.display = "none";
    }
    if (deliveryAddress) {
      deliveryAddress.required = true;
    }
    if (tableRoomNumber) {
      tableRoomNumber.required = false;
    }
  } else if (orderType === "pickup") {
    if (deliveryAddressField) {
      deliveryAddressField.style.display = "none";
    }
    if (deliveryDistanceField) {
      deliveryDistanceField.style.display = "none";
    }
    if (tableRoomField) {
      tableRoomField.style.display = "none";
    }
    if (deliveryAddress) {
      deliveryAddress.required = false;
    }
    if (tableRoomNumber) {
      tableRoomNumber.required = false;
    }
  } else if (orderType === "dine-in") {
    if (deliveryAddressField) {
      deliveryAddressField.style.display = "none";
    }
    if (deliveryDistanceField) {
      deliveryDistanceField.style.display = "none";
    }
    if (tableRoomField) {
      tableRoomField.style.display = "block";
    }
    if (deliveryAddress) {
      deliveryAddress.required = false;
    }
    if (tableRoomNumber) {
      tableRoomNumber.required = true;
    }
  }
  updateCheckout();
}
document.querySelectorAll('input[name="orderType"]').forEach((radio) => {
  radio.addEventListener("change", updateOrderTypeFields);
});
if (deliveryDistance) {
  deliveryDistance.addEventListener("change", updateCheckout);
}
/* ==================== PAYMENT METHOD ==================== */

const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
const paymentTitle = document.getElementById("paymentTitle");
const paymentDescription = document.getElementById("paymentDescription");
const paymentAccount = document.getElementById("paymentAccount");
const paymentInstructions = document.getElementById("paymentInstructions");
const copyPaymentAccount = document.getElementById("copyPaymentAccount");
const paymentAccountLabel = document.getElementById("paymentAccountLabel");

if (copyPaymentAccount) {
  copyPaymentAccount.addEventListener("click", async () => {
    const account = paymentAccount?.textContent?.trim();
    if (!account) {
      return;
    }
    try {
      await navigator.clipboard.writeText(account);
      const originalHTML = copyPaymentAccount.innerHTML;
      copyPaymentAccount.innerHTML = '<i class="bi bi-check-lg"></i>';
      setTimeout(() => {
        copyPaymentAccount.innerHTML = originalHTML;
      }, 1500);
    } catch (error) {
      console.log("Could not copy payment account.");
    }
  });
}

/* ==================== ORDER CONFIRMATION ==================== */
const orderConfirmation = document.getElementById("orderConfirmation");
const orderConfirmationBackdrop = document.getElementById(
  "orderConfirmationBackdrop",
);
const orderConfirmationClose = document.getElementById(
  "orderConfirmationClose",
);
const confirmationDoneBtn = document.getElementById("confirmationDoneBtn");
const confirmationOrderNumber = document.getElementById(
  "confirmationOrderNumber",
);
const confirmationCustomer = document.getElementById("confirmationCustomer");
const confirmationPhone = document.getElementById("confirmationPhone");
const confirmationOrderType = document.getElementById("confirmationOrderType");
const confirmationPayment = document.getElementById("confirmationPayment");
const confirmationReference = document.getElementById("confirmationReference");
const confirmationItemCount = document.getElementById("confirmationItemCount");
const confirmationItems = document.getElementById("confirmationItems");
const confirmationTotal = document.getElementById("confirmationTotal");

function getPaymentName(payment) {
  const names = {
    cbe: "CBE",
    telebirr: "Telebirr",
    ebirr: "E-Birr",
  };
  return names[payment] || payment;
}
function getOrderTypeName(orderType) {
  const names = {
    delivery: "Delivery",
    pickup: "Pickup",
    "dine-in": "Dine-in",
  };
  return names[orderType] || orderType;
}

function showOrderConfirmation(orderData) {
  if (!orderConfirmation) return;
  if (confirmationOrderNumber) {
    confirmationOrderNumber.textContent = orderData.orderNumber;
  }
  if (confirmationCustomer) {
    confirmationCustomer.textContent = orderData.customerName;
  }
  if (confirmationPhone) {
    confirmationPhone.textContent = orderData.phone;
  }
  if (confirmationOrderType) {
    confirmationOrderType.textContent = getOrderTypeName(orderData.orderType);
  }
  if (confirmationPayment) {
    confirmationPayment.textContent = getPaymentName(orderData.payment.method);
  }
  if (confirmationReference) {
    confirmationReference.textContent =
      orderData.payment.reference || "Not provided";
  }
  if (confirmationItemCount) {
    const count = orderData.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );
    confirmationItemCount.textContent = `${count} ${count === 1 ? "item" : "items"}`;
  }
  if (confirmationItems) {
    confirmationItems.innerHTML = "";
    orderData.items.forEach((item) => {
      const itemElement = document.createElement("div");
      itemElement.className = "confirmation-item";
      itemElement.innerHTML = `
            <div>
                <strong>${item.product}</strong>
                <span>${item.quantity} × ETB ${item.price.toLocaleString()}</span>
            </div>
            <strong>
                ETB ${item.total.toLocaleString()}
            </strong>
        `;
      confirmationItems.appendChild(itemElement);
    });
  }
  if (confirmationTotal) {
    confirmationTotal.textContent = `ETB ${orderData.total.toLocaleString()}`;
  }
  if (confirmationDoneBtn) {
    confirmationDoneBtn.addEventListener("click", closeOrderConfirmation);
  }
  orderConfirmation.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeOrderConfirmation() {
  if (!orderConfirmation) return;
  orderConfirmation.classList.remove("active");
  document.body.style.overflow = "";
}
if (orderConfirmationClose) {
  orderConfirmationClose.addEventListener("click", closeOrderConfirmation);
}
if (orderConfirmationBackdrop) {
  orderConfirmationBackdrop.addEventListener("click", closeOrderConfirmation);
}

/* ==================== CHECKOUT SUBMIT ==================== */
let customerPaymentMethods = [];

async function loadCustomerPaymentMethods() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/payment-methods`);
    const data = await response.json();
    if (!data.success) return;

    customerPaymentMethods = data.methods;
    renderCustomerPaymentOptions();
  } catch (error) {
    console.error("Failed to load payment methods");
  }
}

function renderCustomerPaymentOptions() {
  const container = document.getElementById("customerPaymentOptions");
  if (!container) return;
  container.innerHTML = "";

  customerPaymentMethods.forEach((method, index) => {
    const label = document.createElement("label");
    label.className = "payment-method-option";
    label.innerHTML = `
      <input type="radio" name="paymentMethod" value="${method.code.toLowerCase()}" ${index === 0 ? "checked" : ""} />
      <span class="payment-method-content">
        <span class="payment-method-logo">${method.code.slice(0, 2).toUpperCase()}</span>
        <span>
          <strong>${method.label}</strong>
          <small>${method.description || ""}</small>
        </span>
        <i class="bi bi-check-circle-fill"></i>
      </span>
    `;
    container.appendChild(label);
  });

  // Wire the radios
  container.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener("change", updatePaymentDetails);
  });

  // Show the first one by default
  updatePaymentDetails();
}

function updatePaymentDetails() {
  const selected = document.querySelector(
    'input[name="paymentMethod"]:checked',
  );
  const instructions = document.getElementById("paymentInstructions");
  if (!selected || !instructions) return;

  const method = customerPaymentMethods.find(
    (m) => m.code.toLowerCase() === selected.value,
  );
  if (!method) return;

  instructions.style.display = "flex";
  document.getElementById("paymentTitle").textContent = method.label;
  document.getElementById("paymentDescription").textContent =
    method.description || "";
  document.getElementById("paymentAccountLabel").textContent =
    `${method.label} Account`;
  document.getElementById("paymentAccount").textContent = method.accountNumber;
}

// Copy button
document
  .getElementById("copyPaymentAccount")
  ?.addEventListener("click", async () => {
    const account = document.getElementById("paymentAccount").textContent;
    if (!account || account === "—") return;
    try {
      await navigator.clipboard.writeText(account);
      window.showToast("Account copied!", "success");
    } catch (error) {
      window.showToast("Could not copy.", "error");
    }
  });

// Start
loadCustomerPaymentMethods();

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateDeliveryDistance()) {
      return;
    }

    const customerName = document.getElementById("checkoutName")?.value.trim();
    const phone = document.getElementById("checkoutPhone")?.value.trim();

    const orderType = document.querySelector(
      'input[name="orderType"]:checked',
    )?.value;

    const paymentMethod = document.querySelector(
      'input[name="paymentMethod"]:checked',
    )?.value;

    const paymentReference = document
      .getElementById("paymentReference")
      ?.value.trim();

    const notes = document.getElementById("checkoutNotes")?.value.trim();
    const subtotal = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
    const deliveryFee = getDeliveryFee();
    const selectedDistance =
      document.getElementById("deliveryDistance")?.selectedOptions?.[0];

    const orderData = {
      customerName,
      phone,
      orderType,
      address: orderType === "delivery" ? deliveryAddress?.value.trim() : "",
      deliveryDistance:
        orderType === "delivery" ? selectedDistance?.dataset.range || "" : "",
      deliveryFee,
      tableRoom: orderType === "dine-in" ? tableRoomNumber?.value.trim() : "",
      payment: {
        method: paymentMethod,
        reference: paymentReference,
      },
      notes,
      items: cart.map((item) => ({
        foodId: item.foodId,
        product: item.product,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        total: item.price * item.quantity,
      })),
      subtotal,
      total: subtotal + deliveryFee,
    };

    try {
      const response = await fetch(`${window.API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      const data = await response.json();
      if (!data.success || !response.ok) {
        if (data.errors && data.errors.length > 0) {
          const errorMsg = data.errors.map((err) => err.message).join(" | ");
          window.showToast(errorMsg, "error");
        } else {
          window.showToast(data.message || "Failed to place order.", "error");
        }
        return;
      }
      orderData.orderNumber = data.order.orderNumber;
      showOrderConfirmation(orderData);
      window.showToast(
        data.message || "Your Order is Placed Successfully.",
        "success",
      );

      checkoutForm.reset();
      checkoutSection.style.display = "none";
      cart.length = 0;
      updateCart();
      updateOrderTypeFields();
      updateCheckout();
    } catch (error) {
      window.showToast("Network error. Could not place order.", "error");
    }
  });
}

/* ==================== INITIALIZE ==================== */

updateOrderTypeFields();
updateCheckout();
updateCart();

/* =====================================================
   FAVORITE FOOD BUTTON
===================================================== */
const favoriteButtons = document.querySelectorAll(".food-favorite");
favoriteButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("active");
    const icon = button.querySelector("i");
    if (button.classList.contains("active")) {
      icon.classList.remove("bi-heart");
      icon.classList.add("bi-heart-fill");
    } else {
      icon.classList.remove("bi-heart-fill");
      icon.classList.add("bi-heart");
    }
  });
});

/* =====================================================
   ROOM FAVORITES
===================================================== */
const roomFavoriteButtons = document.querySelectorAll(".room-favorite");
roomFavoriteButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("active");
    const icon = button.querySelector("i");
    if (button.classList.contains("active")) {
      icon.classList.remove("bi-heart");
      icon.classList.add("bi-heart-fill");
    } else {
      icon.classList.remove("bi-heart-fill");
      icon.classList.add("bi-heart");
    }
  });
});

/* =====================================================
   ROOM MODAL
===================================================== */
/* =====================================================
   ROOM BOOKING MODAL
===================================================== */

let roomPaymentMethods = [];

async function loadRoomPaymentMethods() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/payment-methods`);
    const data = await response.json();
    if (!data.success) return;

    roomPaymentMethods = data.methods;

    const container = document.getElementById("roomPaymentOptions");
    if (!container) return;
    container.innerHTML = "";

    roomPaymentMethods.forEach((method, index) => {
      const label = document.createElement("label");
      label.style = "flex:1; min-width:100px; cursor:pointer;";
      label.innerHTML = `
        <input type="radio" name="roomPayment" value="${method.code.toLowerCase()}" ${index === 0 ? "checked" : ""}>
        <span>${method.label}</span>
      `;
      container.appendChild(label);
    });

    // Wire change listeners
    container.querySelectorAll('input[name="roomPayment"]').forEach((radio) => {
      radio.addEventListener("change", updateRoomPaymentDetails);
    });

    // Show the first method by default
    updateRoomPaymentDetails();
  } catch (error) {
    console.error("Failed to load room payment methods");
  }
}

function updateRoomPaymentDetails() {
  const selected = document.querySelector(
    '#roomPaymentOptions input[name="roomPayment"]:checked',
  );
  const detailsBox = document.getElementById("roomPaymentDetails");
  const accountEl = document.getElementById("roomPaymentAccount");
  if (!selected || !detailsBox || !accountEl) return;

  const method = roomPaymentMethods.find(
    (m) => m.code.toLowerCase() === selected.value,
  );
  if (!method) return;

  accountEl.textContent = method.accountNumber;
  detailsBox.style.display = "block";
}

// Copy button
document
  .getElementById("copyRoomPaymentAccount")
  ?.addEventListener("click", async () => {
    const account = document.getElementById("roomPaymentAccount").textContent;
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account);
      window.showToast("Account copied!", "success");
    } catch (error) {
      window.showToast("Could not copy.", "error");
    }
  });

// Load on page start
loadRoomPaymentMethods();

let roomsCache = [];
async function loadRooms() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/rooms`);
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(data.message, "error");
      return;
    }
    roomsCache = data.rooms;
    renderRooms(roomsCache);
  } catch (error) {
    window.showToast("Network Fail , please try again", "error");
  }
}
// Map enum values to display labels
const facilityLabels = {
  WIFI: "Wi-Fi",
  SMART_TV: "Smart TV",
  AC: "AC",
  HEATING: "Heating",
  FAN: "Fan",
  BALCONY: "Balcony",
  TERRACE: "Terrace",
  WINDOW_VIEW: "Window View",
  PRIVATE_BATHROOM: "Private Bathroom",
  SHOWER: "Shower",
  BATHTUB: "Bathtub",
  HOT_WATER: "Hot Water",
  HAIR_DRYER: "Hair Dryer",
  TOILETRIES: "Toiletries",
  BREAKFAST: "Breakfast",
  FRIDGE: "Fridge",
  KITCHEN: "Kitchen",
  COFFEE_MAKER: "Coffee Maker",
  ELECTRIC_KETTLE: "Electric Kettle",
  IRON: "Iron",
  SOFA: "Sofa",
  TELEPHONE: "Telephone",
  LAUNDRY: "Laundry",
  PARKING: "Parking",
  EV_CHARGING: "EV Charging",
  WHEELCHAIR_ACCESSIBLE: "Wheelchair Accessible",
};

async function renderRooms(rooms) {
  const showcase = document.getElementById("roomsShowcase");
  if (!showcase) return;

  showcase.innerHTML = "";

  if (!rooms || rooms.length === 0) {
    showcase.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #888;">
        <h3>No rooms available right now.</h3>
        <p>All Rooms are Reserved, Please check back later.</p>
      </div>
    `;
    return;
  }

  // Group rooms by roomType
  const grouped = {};
  rooms.forEach((room) => {
    if (!grouped[room.roomType]) grouped[room.roomType] = [];
    grouped[room.roomType].push(room);
  });
  const isRoomBookingAllowed = window.publicSettings?.roomBookings !== false;
  // For each group, create one card
  Object.keys(grouped).forEach((type) => {
    const groupRooms = grouped[type];
    const representative = groupRooms[0];
    const total = groupRooms.length;
    const available = groupRooms.filter((r) => r.status === "AVAILABLE").length;

    // Badge logic
    let badgeHtml;
    if (available > 0) {
      badgeHtml = `
        <span class="room-badge available">
          <i class="bi bi-check-circle-fill"></i>
          Available (${available}/${total})
        </span>
      `;
    } else {
      badgeHtml = `
        <span class="room-badge full">
          <i class="bi bi-x-circle-fill"></i>
          Fully Booked
        </span>
      `;
    }

    // Facilities chips
    const facilityChips = (representative.facilities || [])
      .slice(0, 8)
      .map(
        (f) =>
          `<span><i class="bi bi-check-circle"></i> ${
            facilityLabels[f] || f
          }</span>`,
      )
      .join("");
    const buttonHtml = isRoomBookingAllowed
      ? `<button class="room-book-btn" type="button" data-room-name="${representative.roomName}" data-price="${representative.price}" data-room-type="${type}" ${available === 0 ? "disabled" : ""}>
           <span>${available === 0 ? "Fully Booked" : "Book This Room"}</span>
           <i class="bi bi-arrow-right"></i>
         </button>`
      : `<button class="room-book-btn" type="button" disabled style="opacity: 0.5; cursor: not-allowed;">
           <span>Bookings Closed</span>
           <i class="bi bi-lock"></i>
         </button>`;
    // Image
    const imageHtml = representative.roomImage
      ? `<img src="${representative.roomImage}" alt="${representative.roomName}">`
      : `<div style="height:100%;display:flex;align-items:center;justify-content:center;background:#222;"><i class="bi bi-door-open" style="font-size:3rem;color:#555;"></i></div>`;

    const card = document.createElement("div");
    card.className = "room-card";
    card.innerHTML = `
      <div class="room-image">
        ${imageHtml}
        <div class="room-image-overlay"></div>
        ${badgeHtml}
        <div class="room-price-overlay">
          <span>From</span>
          <strong>ETB ${Number(representative.price).toLocaleString()}</strong>
          <small>/ night</small>
        </div>
      </div>
      <div class="room-info">
        <div class="room-top">
          <div>
            <span class="room-type">${type}</span>
            <h3>${representative.roomName}</h3>
          </div>
          <div class="room-rating">
            <i class="bi bi-star-fill"></i>
            <span>${Number(representative.rating).toFixed(1)}</span>
          </div>
        </div>
        <p>${representative.description || "A comfortable room with modern amenities."}</p>
        <div class="room-features">
          <span><i class="bi bi-person-fill"></i> ${representative.guestNumber} Guests</span>
          ${facilityChips}
        </div>
        <div>${buttonHtml}</div>
       
      </div>
    `;
    showcase.appendChild(card);
  });

  // Wire "Book This Room" buttons
  showcase.querySelectorAll(".room-book-btn:not([disabled])").forEach((btn) => {
    btn.addEventListener("click", () => {
      const roomName = btn.dataset.roomName;
      const price = Number(btn.dataset.price);
      const roomType = btn.dataset.roomType;
      openBookingModal(roomName, price, roomType);
    });
  });
}

const bookingModal = document.getElementById("bookingModal");
const bookingClose = document.getElementById("bookingClose");
const bookingBackdrop = document.getElementById("bookingBackdrop");
const bookingForm = document.getElementById("bookingForm");
const roomBookButtons = document.querySelectorAll(".room-book-btn");
const bookingRoomName = document.getElementById("bookingRoomName");
const bookingRoomPrice = document.getElementById("bookingRoomPrice");
const summaryPrice = document.getElementById("summaryPrice");
const summaryNights = document.getElementById("summaryNights");
const summaryTotal = document.getElementById("summaryTotal");
const checkIn = document.getElementById("checkIn");
const checkOut = document.getElementById("checkOut");

let selectedRoomPrice = 0;
let selectedRoomType = "";

checkOut.addEventListener("change", async () => {
  const msgBox = document.getElementById("availabilityMessage");
  const submitBtn = document.querySelector(
    "#bookingForm button[type='submit']",
  );
  if (!checkIn.value || !checkOut.value) {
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
      `${window.API_BASE_URL}/rooms/check-availability?roomType=${selectedRoomType}&checkIn=${checkIn.value}&checkOut=${checkOut.value}`,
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

function openBookingModal(room, price, roomType) {
  selectedRoomPrice = Number(price);
  selectedRoomType = roomType;
  bookingRoomName.textContent = room;
  bookingRoomPrice.textContent = `ETB ${selectedRoomPrice.toLocaleString()}`;
  summaryPrice.textContent = `ETB ${selectedRoomPrice.toLocaleString()}`;
  summaryNights.textContent = "0";
  summaryTotal.textContent = "ETB 0";
  bookingForm.reset();

  const msgBox = document.getElementById("availabilityMessage");
  if (msgBox) msgBox.style.display = "none";

  const firstRadio = document.querySelector(
    '#roomPaymentOptions input[name="roomPayment"]',
  );
  if (firstRadio) {
    firstRadio.checked = true;
    updateRoomPaymentDetails();
  }

  setMinimumDates();
  bookingModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  bookingModal.classList.remove("active");
  document.body.style.overflow = "";
}
function setMinimumDates() {
  const today = new Date();
  const todayString = today.toISOString().split("T")[0];
  checkIn.min = todayString;
  checkOut.min = todayString;
}

bookingClose.addEventListener("click", closeBookingModal);
bookingBackdrop.addEventListener("click", closeBookingModal);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && bookingModal.classList.contains("active")) {
    closeBookingModal();
  }
});

/* =====================================================
   DATE VALIDATION
===================================================== */
checkIn.addEventListener("change", () => {
  if (!checkIn.value) return;
  checkOut.min = checkIn.value;
  if (checkOut.value) {
    checkOut.value = "";
    checkOut.dispatchEvent(new Event("change"));
    document.getElementById("availabilityMessage").style.display = "none";
  }
  checkOut.min = checkIn.value;
  calculateBookingTotal();
});
checkOut.addEventListener("change", calculateBookingTotal);
function calculateBookingTotal() {
  if (!checkIn.value || !checkOut.value) {
    summaryNights.textContent = "0";
    summaryTotal.textContent = "ETB 0";
    return;
  }
  const startDate = new Date(checkIn.value);
  const endDate = new Date(checkOut.value);
  const difference = endDate - startDate;
  const nights = Math.ceil(difference / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    summaryNights.textContent = "0";
    summaryTotal.textContent = "ETB 0";
    return;
  }
  const total = nights * selectedRoomPrice;
  summaryNights.textContent = nights;
  summaryTotal.textContent = `ETB ${total.toLocaleString()}`;
}

/* =====================================================
ROOM BOOKING CONFIRMATION
===================================================== */
const roomBookingConfirmation = document.getElementById(
  "roomBookingConfirmation",
);
const roomConfirmationBackdrop = document.getElementById(
  "roomConfirmationBackdrop",
);
const roomConfirmationClose = document.getElementById("roomConfirmationClose");
const roomConfirmationDone = document.getElementById("roomConfirmationDone");
const roomConfirmationNumber = document.getElementById(
  "roomConfirmationNumber",
);
const confirmationRoomName = document.getElementById("confirmationRoomName");
const confirmationGuestName = document.getElementById("confirmationGuestName");
const confirmationGuestPhone = document.getElementById(
  "confirmationGuestPhone",
);
const confirmationGuestCount = document.getElementById(
  "confirmationGuestCount",
);
const confirmationCheckIn = document.getElementById("confirmationCheckIn");
const confirmationCheckOut = document.getElementById("confirmationCheckOut");
const confirmationRoomPrice = document.getElementById("confirmationRoomPrice");
const confirmationRoomNights = document.getElementById(
  "confirmationRoomNights",
);
const confirmationRoomTotal = document.getElementById("confirmationRoomTotal");

function showRoomBookingConfirmation(bookingData) {
  if (!roomBookingConfirmation) return;
  if (roomConfirmationNumber) {
    roomConfirmationNumber.textContent = bookingData.bookingNumber;
  }
  if (confirmationRoomName) {
    confirmationRoomName.textContent = bookingData.room;
  }
  if (confirmationGuestName) {
    confirmationGuestName.textContent = bookingData.name;
  }
  if (confirmationGuestPhone) {
    confirmationGuestPhone.textContent = bookingData.phone;
  }
  if (confirmationGuestCount) {
    const guestCount = Number(bookingData.guests);
    confirmationGuestCount.textContent = `${guestCount} ${guestCount === 1 ? "Guest" : "Guests"}`;
  }
  if (confirmationCheckIn) {
    confirmationCheckIn.textContent = bookingData.checkIn;
  }
  if (confirmationCheckOut) {
    confirmationCheckOut.textContent = bookingData.checkOut;
  }
  if (confirmationRoomPrice) {
    confirmationRoomPrice.textContent = `ETB ${bookingData.pricePerNight.toLocaleString()}`;
  }
  if (confirmationRoomNights) {
    confirmationRoomNights.textContent = bookingData.nights;
  }
  if (confirmationRoomTotal) {
    confirmationRoomTotal.textContent = `ETB ${bookingData.total.toLocaleString()}`;
  }
  roomBookingConfirmation.classList.add("active");
  document.body.style.overflow = "hidden";
}
function closeRoomBookingConfirmation() {
  if (!roomBookingConfirmation) return;
  roomBookingConfirmation.classList.remove("active");
  document.body.style.overflow = "";
}
if (roomConfirmationClose) {
  roomConfirmationClose.addEventListener("click", closeRoomBookingConfirmation);
}
if (roomConfirmationBackdrop) {
  roomConfirmationBackdrop.addEventListener(
    "click",
    closeRoomBookingConfirmation,
  );
}
if (roomConfirmationDone) {
  roomConfirmationDone.addEventListener("click", closeRoomBookingConfirmation);
}

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    roomBookingConfirmation?.classList.contains("active")
  ) {
    closeRoomBookingConfirmation();
  }
});

/* =====================================================
BOOKING FORM SUBMIT
===================================================== */
bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkIn.value || !checkOut.value) {
    window.showToast(
      "Please select your check-in and check-out dates.",
      "error",
    );
    return;
  }
  const startDate = new Date(checkIn.value);
  const endDate = new Date(checkOut.value);
  const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    window.showToast("Check-out date must be after check-in date.", "error");
    return;
  }
  const paymentMethod =
    document.querySelector('input[name="roomPayment"]:checked')?.value || "cbe";
  const paymentReference = document
    .getElementById("roomPaymentRef")
    .value.trim();
  const body = {
    selectedRoomType,
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    notes: document.getElementById("roomNote").value.trim() || null,
    guests: Number(document.getElementById("guestCount").value),
    name: document.getElementById("guestName").value.trim(),
    phone: document.getElementById("guestPhone").value.trim(),
    email: document.getElementById("guestEmail").value.trim(),
    paymentMethod,
    paymentReference,
  };
  try {
    const response = await fetch(`${window.API_BASE_URL}/room-bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!data.success || !response.ok) {
      if (data.errors && data.errors.length > 0) {
        // Show the first error (or join them together)
        const errorMsg = data.errors.map((err) => err.message).join(" | ");
        window.showToast(errorMsg, "error");
      } else {
        window.showToast(data.message || "faile to book", "error");
      }
      return;
    }
    const bookingData = {
      room: data.booking.roomName,
      name: body.name,
      phone: body.phone,
      guests: body.guests,
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      pricePerNight: selectedRoomPrice,
      nights: data.booking.nights,
      total: data.booking.total,
      bookingNumber: data.booking.bookingNumber,
    };

    showRoomBookingConfirmation(bookingData);
    closeBookingModal();
    bookingForm.reset();
    loadRooms();
    window.showToast(
      data.message || "Your Room is Booked, Please pay in Time",
      "success",
    );
  } catch (error) {
    window.showToast("Network Error , try again", "error");
  }
});

/* =====================================================
   ROOM SCROLL REVEAL
===================================================== */
const roomCards = document.querySelectorAll(".room-card");
if ("IntersectionObserver" in window) {
  const roomObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("room-visible");
          roomObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );
  roomCards.forEach((card) => {
    card.classList.add("room-hidden");
    roomObserver.observe(card);
  });
}

/* =====================================================
   VENUE BOOKING MODAL
===================================================== */

const venueBookingModal = document.getElementById("venueBookingModal");
const venueBookingBackdrop = document.getElementById("venueBookingBackdrop");
const venueBookingClose = document.getElementById("venueBookingClose");
const venueBookingForm = document.getElementById("venueBookingForm");
const venueBookingName = document.getElementById("venueBookingName");
const venueEventDate = document.getElementById("venueEventDate");
const venueEventType = document.getElementById("venueEventType");
const venueGuestName = document.getElementById("venueGuestName");
const venueGuestPhone = document.getElementById("venueGuestPhone");
const venueGuestEmail = document.getElementById("venueGuestEmail");
const venuePaymentReference = document.getElementById("venuePaymentReference");
const venueBookingNotes = document.getElementById("venueBookingNotes");
const venueSummaryName = document.getElementById("venueSummaryName");
const venueSummaryCapacity = document.getElementById("venueSummaryCapacity");
const venueSummaryDate = document.getElementById("venueSummaryDate");
const venueSummaryTotal = document.getElementById("venueSummaryTotal");
const venuePaymentTitle = document.getElementById("venuePaymentTitle");
const venuePaymentDescription = document.getElementById(
  "venuePaymentDescription",
);
const venuePaymentAccount = document.getElementById("venuePaymentAccount");
const venueCopyPayment = document.getElementById("venueCopyPayment");

const venueConfirmation = document.getElementById("venueBookingConfirmation");
const venueConfirmationBackdrop = document.getElementById(
  "venueConfirmationBackdrop",
);
const venueConfirmationClose = document.getElementById(
  "venueConfirmationClose",
);
const venueConfirmationDone = document.getElementById("venueConfirmationDone");
const venueConfirmationNumber = document.getElementById(
  "venueConfirmationNumber",
);
const venueConfirmationVenue = document.getElementById(
  "venueConfirmationVenue",
);
const venueConfirmationCapacity = document.getElementById(
  "venueConfirmationCapacity",
);
const venueConfirmationDate = document.getElementById("venueConfirmationDate");
const venueConfirmationCustomer = document.getElementById(
  "venueConfirmationCustomer",
);
const venueConfirmationPhone = document.getElementById(
  "venueConfirmationPhone",
);
const venueConfirmationPayment = document.getElementById(
  "venueConfirmationPayment",
);
const venueConfirmationReference = document.getElementById(
  "venueConfirmationReference",
);
const venueConfirmationTotal = document.getElementById(
  "venueConfirmationTotal",
);
const venues = document.getElementById("venues");
const venueShowcase = document.getElementById("venueShowcase");

let selectedVenue = "";
let selectedVenueId = null;
let venueCache = [];

async function loadVenues() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/venues`);
    const data = await response.json();
    if (!data.success || !response.ok) {
      window.showToast(
        data.message || "No Venue Available for now, try later ",
        "error",
      );
    }
    venueCache = data.venues;
    renderVenues(venueCache);
  } catch (error) {
    window.showToast("Network Error, try again", "error");
  }
}

const venueFacilityLable = {
  PROJECTOR: "Projector",
  SOUND_SYSTEM: "Sound System",
  MICROPHONE: "Microphone",
  STAGE: "Stage",
  WIFI: "Wi-fi",
  CHAIRS: "Chairs",
  TABLES: "Tables",
  PRAYER_AREA: "Prayer Area",
  AC: "AC",
  CATERING: "Catering",
  PARKING: "Parking",
  WHEELCHAIR_ACCESSIBLE: "Wheelchair Accessible",
};

function renderVenues(venues) {
  if (!venueShowcase) return;
  venueShowcase.innerHTML = "";
  const isVenueBookingAllowed = window.publicSettings?.venueBookings !== false;
  venues.forEach((venue) => {
    const div = document.createElement("div");
    div.classList = "col-12 col-md-6 venue-card-wrap";

    // Facilities chips
    const facilityChips = (venue.facilities || [])
      .slice(0, 8)
      .map(
        (f) =>
          `<span><i class="bi bi-check-circle"></i> ${
            venueFacilityLable[f] || f
          }</span>`,
      )
      .join("");

    // Image
    const imageHtml = venue.image
      ? `<img src="${venue.image}" alt="${venue.name}">`
      : `<div style="height:100%;display:flex;align-items:center;justify-content:center;background:#222;"><i class="bi bi-door-open" style="font-size:3rem;color:#555;"></i></div>`;

    // Status logic
    const isAvailable = venue.status === "AVAILABLE";

    // Use your EXISTING CSS classes for badges (top-left and bottom-right)
    const categoryBadge = `
      <span class="venue-badge categStatus">
        <i class="bi bi-briefcase"></i> ${venue.category}
      </span>
    `;

    const statusBadge = isAvailable
      ? `<span class="venue-badge available">
           <i class="bi bi-check-circle-fill"></i> Available
         </span>`
      : `<span class="venue-badge booked" >
           <i class="bi bi-x-circle-fill"></i> Booked
         </span>`;

    // Price Badge (bottom right)
    const priceBadge = `
      <span class="venue-badge" style="bottom: 18px; right: 18px; left: auto; top: auto;">
        ETB ${Number(venue.price).toLocaleString()}/day
      </span>
    `;

    // Button logic
    const buttonHtml = isVenueBookingAllowed
      ? `<button class="venue-btn" type="button" data-venue="${venue.name}" data-id="${venue.id}">
           <span>Inquire Now</span>
           <i class="bi bi-arrow-right"></i>
         </button>`
      : `<button class="venue-btn" type="button" disabled style="opacity: 0.5; cursor: not-allowed;">
           <span>Bookings Closed</span>
           <i class="bi bi-lock"></i>
         </button>`;

    div.innerHTML = `
      <div class="venue-card">
        <div class="venue-image" style="position: relative;">
          ${imageHtml}
          
          ${categoryBadge}
          ${statusBadge}
          ${priceBadge}
        </div>

        <div class="venue-content">
          <div class="venue-title-row">
            <div>
              <h3>${venue.name}</h3>
            </div>
            <span class="venue-icon">
              <i class="bi bi-easel"></i>
            </span>
          </div>

          <p>${venue.description || "A beautiful venue for your event."}</p>

          <div class="venue-features">
            <span>
              <i class="bi bi-people"></i>
              ${venue.capacity} Guests
            </span>
            ${facilityChips}
          </div>

          <div>${buttonHtml}</div>
        </div>
      </div>
    `;

    venueShowcase.appendChild(div);
  });

  // Attach listeners only to enabled buttons
  venueShowcase
    .querySelectorAll(".venue-btn:not([disabled])")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        const venueId = Number(btn.dataset.id);
        const venue = venueCache.find((v) => v.id === venueId);
        if (!venue) return;
        openVenueBookingModal(venue);
      });
    });
}

let venuePaymentMethods = [];

async function loadVenuePaymentMethods() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/payment-methods`);
    const data = await response.json();
    if (!data.success) return;

    venuePaymentMethods = data.methods;

    const container = document.querySelector(".venue-payment-options");
    if (!container) return;
    container.innerHTML = "";

    data.methods.forEach((method, index) => {
      const label = document.createElement("label");
      label.className = "venue-payment-option";
      label.innerHTML = `
        <input type="radio" name="venuePaymentMethod" value="${method.code.toLowerCase()}" ${index === 0 ? "checked" : ""}>
        <span>
          <strong>${method.label}</strong>
          <small>${method.description || ""}</small>
        </span>
      `;
      container.appendChild(label);
    });

    container
      .querySelectorAll('input[name="venuePaymentMethod"]')
      .forEach((radio) => {
        radio.addEventListener("change", updateVenuePaymentDetails);
      });

    updateVenuePaymentDetails();
  } catch (error) {
    console.error("Failed to load payment methods");
  }
}

function updateVenuePaymentDetails() {
  const selected = document.querySelector(
    'input[name="venuePaymentMethod"]:checked',
  );
  if (!selected) return;

  const method = venuePaymentMethods.find(
    (m) => m.code.toLowerCase() === selected.value,
  );
  if (!method) return;

  venuePaymentTitle.textContent = method.label;
  venuePaymentDescription.textContent = method.description || "";
  venuePaymentAccount.textContent = method.accountNumber;
}
// Venue Live Availability Check
venueEventDate.addEventListener("change", async () => {
  const date = new Date(`${venueEventDate.value}T00:00:00`);
  venueSummaryDate.textContent = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const msgBox = document.getElementById("venueAvailabilityMessage");
  if (!venueEventDate.value || !selectedVenueId) {
    if (msgBox) msgBox.style.display = "none";
    return;
  }
  if (msgBox) {
    msgBox.style.display = "block";
    msgBox.textContent = "Checking availability...";
    msgBox.style.color = "#aaa";
  }
  try {
    const res = await fetch(
      `${window.API_BASE_URL}/venues/check-availability?venueId=${selectedVenueId}&eventDate=${venueEventDate.value}`,
    );
    const data = await res.json();
    if (msgBox) {
      if (data.success) {
        msgBox.style.color = "#48a868";
        msgBox.textContent = data.message;
      } else {
        msgBox.style.color = "#d05a5a";
        msgBox.textContent = data.message;
      }
    }
  } catch (error) {
    if (msgBox) msgBox.style.display = "none";
  }
});
function openVenueBookingModal(venue) {
  selectedVenueId = venue.id;
  venueBookingForm.reset();
  const msgBox = document.getElementById("venueAvailabilityMessage");
  msgBox.style.display = "none";
  venueBookingName.textContent = venue.name;
  venueSummaryName.textContent = venue.name;
  venueSummaryCapacity.textContent = venue.capacity + "guests";
  venueSummaryTotal.textContent = `ETB ${Number(venue.price).toLocaleString()}`;
  venueEventDate.min = new Date().toISOString().split("T")[0];

  loadVenuePaymentMethods();
  venueBookingModal.classList.add("active");
}

if (venueBookingForm) {
  venueBookingForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const selectedPayment = document.querySelector(
      'input[name="venuePaymentMethod"]:checked',
    );

    if (
      !venueEventDate.value ||
      !venueGuestName.value ||
      !venueGuestPhone.value ||
      !selectedPayment
    ) {
      window.showToast(
        "Name, Phone, Date and Payment Method are required.",
        "error",
      );
      return;
    }

    const body = {
      venueId: selectedVenueId,
      customerName: venueGuestName.value.trim(),
      phone: venueGuestPhone.value.trim(),
      email: venueGuestEmail.value.trim(),
      eventType: venueEventType.value,
      eventDate: venueEventDate.value, // raw ISO
      paymentMethod: selectedPayment.value,
      paymentReference: venuePaymentReference.value.trim(),
      notes: venueBookingNotes.value.trim(),
    };

    try {
      const response = await fetch(`${window.API_BASE_URL}/venue-bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!data.success || !response.ok) {
        if (data.errors && data.errors.length > 0) {
          // Show the first error (or join them together)
          const errorMsg = data.errors.map((err) => err.message).join(" | ");
          window.showToast(errorMsg, "error");
        } else {
          window.showToast(data.message || "Failed to book venue.", "error");
        }
        return;
      }

      // Build confirmation from server response
      const confirmationData = {
        bookingNumber: data.booking.bookingNumber,
        venue: data.booking.venueName,
        capacity: data.booking.capacity,
        eventDate: data.booking.eventDate,
        customer: body.customerName,
        phone: body.phone,
        paymentMethod: body.paymentMethod.toUpperCase(),
        paymentReference: body.paymentReference,
        amount: data.booking.amount,
      };

      closeVenueBookingModal();
      showVenueConfirmation(confirmationData);
      window.showToast("Your venue has been booked!", "success");

      venueBookingForm.reset();
      selectedVenueId = null;
      loadVenues();
    } catch (error) {
      window.showToast("Network error.", "error");
    }
  });
}

venueCopyPayment.addEventListener("click", async () => {
  const account = venuePaymentAccount.textContent;
  if (!account || account === "-") return;
  try {
    await navigator.clipboard.writeText(account);
    venueCopyPayment.innerHTML = '<i class="bi bi-check-lg"></i>';
    setTimeout(() => {
      venueCopyPayment.innerHTML = '<i class="bi bi-copy"></i>';
    }, 1500);
  } catch (error) {
    console.log("Copy failed:", error);
  }
});

function closeVenueBookingModal() {
  venueBookingModal.classList.remove("active");
  document.body.style.overflow = "";
}

venueBookingClose.addEventListener("click", closeVenueBookingModal);
venueBookingBackdrop.addEventListener("click", closeVenueBookingModal);

function showVenueConfirmation(bookingData) {
  venueConfirmationNumber.textContent = bookingData.bookingNumber;
  venueConfirmationVenue.textContent = bookingData.venue;
  venueConfirmationCapacity.textContent = bookingData.capacity + " guests";
  venueConfirmationDate.textContent = bookingData.eventDate;
  venueConfirmationCustomer.textContent = bookingData.customer;
  venueConfirmationPhone.textContent = bookingData.phone;
  venueConfirmationPayment.textContent = bookingData.paymentMethod;
  venueConfirmationReference.textContent =
    bookingData.paymentReference || "N/A";
  venueConfirmationTotal.textContent = `ETB ${Number(bookingData.amount).toLocaleString()}`;

  venueConfirmation.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeVenueConfirmation() {
  venueConfirmation.classList.remove("active");
  document.body.style.overflow = "";
}

venueConfirmationClose.addEventListener("click", closeVenueConfirmation);
venueConfirmationBackdrop.addEventListener("click", closeVenueConfirmation);
venueConfirmationDone.addEventListener("click", closeVenueConfirmation);

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (venueConfirmation.classList.contains("active")) {
    closeVenueConfirmation();
    return;
  }

  if (venueBookingModal.classList.contains("active")) {
    closeVenueBookingModal();
  }
});

// PUBLIC SETTING LOADING
async function loadPublicSettings() {
  try {
    const response = await fetch(`${window.API_BASE_URL}/settings/public`);
    const data = await response.json();

    if (!data.success || !data.settings) return;
    const s = data.settings;
    window.publicSettings = s;

    updateStaticTexts(s);
    applyCheckoutSettings(s);
    applyBookingSettings(s);
  } catch (error) {
    console.error("Failed to load public settings", error);
  }
}

// --- Text Updates ---
function updateStaticTexts(s) {
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text) el.textContent = text;
  };

  // Hero
  const heroHotelName = document.getElementById("heroHotelName");
  if (heroHotelName && s.hotelName)
    heroHotelName.innerHTML = `<span></span>${s.hotelName}<span></span>`;
  const heroHotelTag = document.getElementById("heroHotelTag");
  if (heroHotelTag && s.tagline)
    heroHotelTag.innerHTML = `<span>${s.tagline}</span>`;
  setText("heroHotelDescription", s.description);

  // Footer
  setText("footerAddress", s.address ? `${s.city}, ${s.country}` : "");
  const footerPhone = document.getElementById("footerPhone");
  if (footerPhone && s.phone) {
    footerPhone.textContent = s.phone;
    footerPhone.href = `tel:${s.phone}`;
  }
  const footerEmail = document.getElementById("footerEmail");
  if (footerEmail && s.email) {
    footerEmail.textContent = s.email;
    footerEmail.href = `mailto:${s.email}`;
  }

  // Contact
  setText("contactHotelName", s.hotelName);
  setText("contactTagline", s.tagline);
  setText("contactAddress", s.address);
  setText("contactMapText", s.address ? `${s.hotelName} · ${s.address}` : "");

  const contactPhone = document.getElementById("contactPhone1");
  if (contactPhone && s.phone) {
    contactPhone.textContent = s.phone;
    contactPhone.href = `tel:${s.phone}`;
  }

  const contactEmail = document.getElementById("contactEmailDisplay");
  if (contactEmail && s.email) {
    contactEmail.textContent = s.email;
    contactEmail.href = `mailto:${s.email}`;
  }

  const contactTelegram = document.getElementById("contactTelegram");
  if (contactTelegram && s.telegram)
    contactTelegram.href = `https://t.me/${s.telegram.replace("@", "")}`;

  const contactMapLink = document.getElementById("contactMapLink");
  if (contactMapLink && s.mapLink) contactMapLink.href = s.mapLink;

  const whatsappLink = document.getElementById("whatsappLink");
  if (whatsappLink && s.whatsapp)
    whatsappLink.href = `https://wa.me/${s.whatsapp.replace(/\D/g, "")}`;
}

// --- Order Settings Logic ---
function applyCheckoutSettings(s) {
  const checkoutBtn = document.getElementById("cartCheckoutBtn");

  if (s.acceptOrders === false) {
    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.textContent = "Orders Closed";
      checkoutBtn.style.opacity = "0.5";
    }
  }

  const orderTypeOptions = document.querySelectorAll(".order-type-option");
  const deliveryOption = document
    .querySelector('input[name="orderType"][value="delivery"]')
    ?.closest(".order-type-option");
  const pickupOption = document
    .querySelector('input[name="orderType"][value="pickup"]')
    ?.closest(".order-type-option");
  const dineInOption = document
    .querySelector('input[name="orderType"][value="dine-in"]')
    ?.closest(".order-type-option");

  if (s.deliveryOrders === false && deliveryOption)
    deliveryOption.style.display = "none";
  if (s.pickupOrders === false && pickupOption)
    pickupOption.style.display = "none";
  if (s.dineInOrders === false && dineInOption)
    dineInOption.style.display = "none";

  const currentSelected = document.querySelector(
    'input[name="orderType"]:checked',
  );
  if (
    currentSelected &&
    currentSelected.closest(".order-type-option").style.display === "none"
  ) {
    const firstVisible = Array.from(orderTypeOptions).find(
      (opt) => opt.style.display !== "none",
    );
    if (firstVisible) {
      const radio = firstVisible.querySelector('input[type="radio"]');
      radio.checked = true;
      radio.dispatchEvent(new Event("change"));
    }
  }
}

// --- Booking Settings Logic ---
function applyBookingSettings(s) {
  if (s.roomBookings === false) {
    document.querySelectorAll(".room-book-btn").forEach((btn) => {
      btn.disabled = true;
      btn.style.opacity = "0.5";
      btn.style.cursor = "not-allowed";
      const span = btn.querySelector("span");
      if (span) span.textContent = "Booking Disabled";
    });
  }

  if (s.venueBookings === false) {
    document.querySelectorAll(".venue-btn").forEach((btn) => {
      btn.disabled = true;
      btn.style.opacity = "0.5";
      btn.style.cursor = "not-allowed";
      const span = btn.querySelector("span");
      if (span) span.textContent = "Booking Disabled";
    });
  }
  // 3. Check-in / Check-out times (Optional: If you have elements for this)
  document
    .querySelectorAll(".check-in-time-display")
    .forEach((el) => (el.textContent = s.checkInTime || "14:00"));
  document
    .querySelectorAll(".check-out-time-display")
    .forEach((el) => (el.textContent = s.checkOutTime || "12:00"));
}

// CONTACT
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();
    const phone = document.getElementById("contactPhone").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const subject = document.getElementById("contactSubject").value.trim();
    const message = document.getElementById("contactMessage").value.trim();
    if (!name || !phone || !message) {
      window.showToast("Name, phone and message are required.", "error");
      return;
    }
    try {
      const response = await fetch(`${window.API_BASE_URL}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject,
          message,
        }),
      });
      const data = await response.json();
      if (!data.success || !response.ok) {
        window.showToast(data.message || "Failed to send Message", "error");
        return;
      }
      window.showToast(data.message || "Message sent Successfully!", "success");
      document.getElementById("messageAlert").classList.remove("d-none");
      contactForm.reset();
      setTimeout(() => {
        document.getElementById("messageAlert").classList.add("d-none");
      }, 3000);
    } catch (error) {
      window.showToast("Network error. please try again", "error");
    }
  });
}

// FOOTER
const footerYear = document.getElementById("footerYear");

if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > 500);
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

// Start
// ✅ NEW WAY (Settings load first, then the rest)
async function initializeApp() {
  await loadPublicSettings(); // Wait for settings to download

  loadMenuCategoryFilter();
  loadMenu();
  loadRooms();
  loadVenues();
}
initializeApp();
