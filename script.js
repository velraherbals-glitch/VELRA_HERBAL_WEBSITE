/*
================================================================
  VELRA HERBAL - E-COMMERCE CORE ENGINE
  Handles: Product DB, Cart, Wishlist, Navigation Hydration,
           Filters, Details Views, and Checkout Interactions
================================================================
*/

// --- PRODUCT CATALOG DATABASE ---
var API_BASE_URL = window.API_BASE_URL || "http://localhost:5000";
let PRODUCTS = {};
let COMBOS = {};

const PRODUCT_METADATA = {
  "glow-face": {
    tagline: "Unveil Your Natural Inner Radiance",
    ingredients: ["Multani Mitti (Fuller's Earth)", "Rose Powder", "Kasturi Manjal (Wild Turmeric)", "Green Gram", "Hibiscus"],
    benefits: ["Promotes natural skin radiance and glow care", "Provides rich herbal skin care support", "Enhances healthy-looking, smooth skin texture"],
    usage: "Mix 1-2 teaspoons with fresh water or pure rose water to form a smooth paste. Apply evenly over face and neck, avoiding the eye area. Leave on for 10-15 minutes, then wash off gently with cool water.",
    imgFront: "front logo/Velra Glow Face Pack.png",
    imgBack: "back logo/new/glow face.png",
    rating: 4.8, reviews: 124
  },
  "hair-care": {
    tagline: "Nourish Your Scalp, Strengthen Your Hair",
    ingredients: ["Shikakai", "Amla (Gooseberry)", "Hibiscus", "Fenugreek (Methi)", "Tulsi (Holy Basil)"],
    benefits: ["Supports deep hair care and root strengthening", "Enhances scalp cleanliness and health support", "Promotes visibly thick, healthy-looking, shiny hair"],
    usage: "Mix with lukewarm water or fresh curd to form a medium-thick paste. Gently massage into scalp and apply down the lengths of hair. Leave for 15-20 minutes, then rinse thoroughly with plain water.",
    imgFront: "front logo/Velra Hair Care Pack.png",
    imgBack: "back logo/new/hair care.png",
    rating: 4.9, reviews: 142
  },
  "orange-glow": {
    tagline: "Brightening Citric Freshness for Skin",
    ingredients: ["Orange Peel Powder", "Aloe Vera Powder", "Multani Mitti", "Kasturi Manjal"],
    benefits: ["Provides dedicated glow care and natural brightening support", "Delivers immediate cooling and fresh skin feel", "Aids in reducing dark spots and evening skin tone"],
    usage: "Mix 1-2 teaspoons with rose water or cold water. Apply a thin layer to clean skin. Allow it to sit for 10-15 minutes, then massage in circular motions while rinsing with cool water.",
    imgFront: "front logo/Velra Orange Glow Pack.png",
    imgBack: "back logo/new/orange glow.png",
    rating: 4.7, reviews: 98
  },
  "acne-care": {
    tagline: "Purifying Defense Against Blemishes",
    ingredients: ["Neem Powder", "Tulsi Powder", "Multani Mitti", "Kasturi Manjal"],
    benefits: ["Offers premium skin care and purifying support", "Provides immediate oil control and sebum regulation", "Soothes irritation and leaves a fresh skin feel"],
    usage: "Mix with pure water or organic cucumber juice. Apply to acne-prone zones or entire face. Leave on for 10-12 minutes, then wash off with cool water. Use twice a week.",
    imgFront: "front logo/Velra Acne Care Pack.png",
    imgBack: "back logo/new/Acne care.png",
    rating: 4.8, reviews: 115
  },
  "hair-spa": {
    tagline: "Deep Conditioning and Softness Therapy",
    ingredients: ["Hibiscus Powder", "Fenugreek Powder", "Aloe Vera Powder"],
    benefits: ["Delivers deep conditioning hair spa support at home", "Promotes rich hair softness and static control", "Aids in scalp hydration and flake reduction"],
    usage: "Blend with water, coconut milk, or curd. Apply generously from hair roots to ends. Wrap hair in a warm towel for enhanced penetration. Wash off after 20 minutes with lukewarm water.",
    imgFront: "front logo/Velra Hair Spa Pack.png",
    imgBack: "back logo/new/hair spa.png",
    rating: 4.9, reviews: 86
  },
  "skin-soft": {
    tagline: "Ultra-Hydrating Skin Velvet Care",
    ingredients: ["Green Gram Powder", "Aloe Vera Powder", "Orange Powder"],
    benefits: ["Provides gentle skin soft care and dry skin therapy", "Supports natural moisture barrier and healthy skin look", "Mildly exfoliates to leave an incredibly fresh skin feel"],
    usage: "Mix with fresh milk, honey, or water. Massage onto face and neck in soft circular motions. Leave to dry for 10-15 minutes. Wash off gently while massaging to remove dead skin cells.",
    imgFront: "front logo/Velra Skin Soft Pack.png",
    imgBack: "back logo/new/softskin.png",
    rating: 4.7, reviews: 74
  },
  "mini-booster": {
    tagline: "Concentrated Botanical Growth Tonic",
    ingredients: ["Fenugreek Powder", "Amla Powder", "Aloe Vera Powder"],
    benefits: ["Concentrated scalp care and hair booster support", "Strengthens follicles and minimizes hair fall issues", "Promotes noticeably healthy-looking, resilient hair growth"],
    usage: "Mix 1-2 spoons with plain water or tea decoction. Apply directly to scalp. Leave on for 15-20 minutes, massaging occasionally. Rinse thoroughly.",
    imgFront: "front logo/Velra Mini Hair Booster.png",
    imgBack: "back logo/new/mini hair booster.png",
    rating: 4.8, reviews: 103
  },
  "premium-box": {
    value: 533, badge: "Best Value",
    tagline: "The Complete Luxury Wellness Ritual",
    contents: ["Velra Glow Face Pack", "Velra Hair Care Pack", "Velra Orange Glow Pack", "Velra Acne Care Pack", "Velra Hair Spa Pack", "Velra Skin Soft Pack", "Velra Mini Hair Booster"],
    imgFront: "brand-banner.png", pouchVisuals: ["glow-face", "hair-care", "hair-spa"],
    benefits: ["Full beauty regime spanning intensive face and premium hair care", "Massive value savings compared to individual item purchases", "An elegant premium box set perfect for gifting"],
    usage: "Utilize products sequentially throughout the week as recommended in our Guided Herbal Wellness handbook included in the box.",
    ingredients: []
  },
  "daily-care-box": {
    value: 296, badge: "Most Popular",
    tagline: "Essential Everyday Natural Shield",
    contents: ["Velra Glow Face Pack", "Velra Hair Care Pack", "Velra Orange Glow Pack", "Velra Acne Care Pack"],
    imgFront: "brand-banner.png", pouchVisuals: ["glow-face", "hair-care", "acne-care"],
    benefits: ["Core daily glow and scalp protection items", "Easy-to-follow basic routine", "Designed for all skin and hair types"],
    usage: "Rotate the face packs every alternate day. Use the Hair Care Pack once or twice a week as a rich hair treatment.",
    ingredients: []
  },
  "trial-box": {
    value: 217, badge: "Starter Pack",
    tagline: "Discover Your Wellness Journey",
    contents: ["Velra Glow Face Pack", "Velra Orange Glow Pack", "Velra Hair Care Pack"],
    imgFront: "brand-banner.png", pouchVisuals: ["glow-face", "orange-glow", "hair-care"],
    benefits: ["The ultimate entry points into our beauty and wellness systems", "Exceptional, affordable trial rate", "Instant revitalization for skin and scalp"],
    usage: "Perfect for testing skin and hair compatibility. Standard usage instructions of individual items apply.",
    ingredients: []
  }
};

async function loadCatalog() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    const result = await response.json();
    const items = result.data || [];
    
    items.forEach(item => {
      const meta = PRODUCT_METADATA[item.sku] || {};
      const productObj = {
        id: item.sku,
        name: item.name,
        price: parseFloat(item.price),
        weight: item.weight,
        category: item.category,
        description: item.description,
        isCombo: item.category === 'combo',
        ...meta
      };
      
      if (productObj.isCombo) {
        COMBOS[productObj.id] = productObj;
      } else {
        PRODUCTS[productObj.id] = productObj;
      }
    });
  } catch (error) {
    console.error('Error loading products from API:', error);
  }
}

// --- GLOBAL STATE MANAGEMENT (localStorage) ---
let Cart = JSON.parse(localStorage.getItem("velra_cart")) || [];
let Wishlist = JSON.parse(localStorage.getItem("velra_wishlist")) || [];

function saveCart() {
  localStorage.setItem("velra_cart", JSON.stringify(Cart));
  updateHeaderBadges();
}

function saveWishlist() {
  localStorage.setItem("velra_wishlist", JSON.stringify(Wishlist));
  updateHeaderBadges();
}

// --- E-COMMERCE CORE FUNCTIONS ---
function addToCart(productId, quantity = 1, isCombo = false) {
  const itemDb = isCombo ? COMBOS[productId] : PRODUCTS[productId];
  if (!itemDb) return;

  const existingItemIndex = Cart.findIndex(item => item.id === productId && item.isCombo === isCombo);

  if (existingItemIndex > -1) {
    Cart[existingItemIndex].quantity += quantity;
  } else {
    Cart.push({
      id: productId,
      name: itemDb.name,
      price: itemDb.price,
      weight: isCombo ? "Bundle" : itemDb.weight,
      image: isCombo ? "brand-banner.png" : itemDb.imgFront,
      isCombo: isCombo,
      quantity: quantity
    });
  }

  saveCart();
  showToast(`🌿 ${itemDb.name} added to your Cart!`);
}

function removeFromCart(productId, isCombo = false) {
  Cart = Cart.filter(item => !(item.id === productId && item.isCombo === isCombo));
  saveCart();
  showToast("🗑️ Item removed from Cart.");
}

function updateCartQuantity(productId, isCombo, quantity) {
  const target = Cart.find(item => item.id === productId && item.isCombo === isCombo);
  if (target) {
    target.quantity = parseInt(quantity);
    if (target.quantity <= 0) {
      removeFromCart(productId, isCombo);
    } else {
      saveCart();
    }
  }
}

function toggleWishlist(productId, isCombo = false) {
  const existingIndex = Wishlist.findIndex(item => item.id === productId && item.isCombo === isCombo);
  const itemDb = isCombo ? COMBOS[productId] : PRODUCTS[productId];

  if (existingIndex > -1) {
    Wishlist.splice(existingIndex, 1);
    showToast("🤍 Removed from Wishlist.");
  } else {
    Wishlist.push({ id: productId, isCombo: isCombo, name: itemDb.name });
    showToast("❤️ Added to Wishlist!");
  }
  saveWishlist();
}

function getCartCount() {
  return Cart.reduce((acc, curr) => acc + curr.quantity, 0);
}

function getCartSubtotal() {
  return Cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
}

// --- UTILITY TOAST NOTIFICATION ---
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-text">${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "slideRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// --- HEADER & FOOTER TEMPLATE HYDRATION ---
function injectHeaderAndFooter() {
  const headerContainer = document.getElementById("main-header");
  const footerContainer = document.getElementById("main-footer");

  if (headerContainer) {
    const isCustomerLoggedIn = !!localStorage.getItem("velra_customer_token");
    const accountLink = isCustomerLoggedIn
      ? `<li><a href="dashboard.html" class="nav-link" id="nav-account">My Account</a></li>`
      : `<li><a href="login.html" class="nav-link" id="nav-login">Sign In</a></li>`;

    headerContainer.innerHTML = `
      <div class="announcement-bar">
        ✨ Free Shipping Across India on Orders Above ₹499 ✨
      </div>
      <header class="header">
        <div class="container nav-container">
          <a href="index.html" class="logo">
            <img src="velra-logo.png" alt="Velra Herbal Logo">
          </a>
          
          <ul class="nav-menu" id="nav-menu">
            <li><a href="index.html" class="nav-link" id="nav-home">Home</a></li>
            <li><a href="shop.html" class="nav-link" id="nav-shop">Shop</a></li>
            <li><a href="bundles.html" class="nav-link" id="nav-bundles">Combo Box</a></li>
            <li><a href="about.html" class="nav-link" id="nav-about">About Us</a></li>
            <li><a href="contact.html" class="nav-link" id="nav-contact">Contact</a></li>
            ${accountLink}
          </ul>

          <div class="nav-icons" style="display: flex; align-items: center; gap: 1rem;">
            <a href="shop.html" class="icon-btn" aria-label="Search" title="Search">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-search" style="display: block; margin: 0 auto; color: inherit;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </a>
            <a href="${isCustomerLoggedIn ? 'dashboard.html' : 'login.html'}" class="icon-btn" aria-label="${isCustomerLoggedIn ? 'My Account' : 'Sign In'}" id="nav-account-icon" title="${isCustomerLoggedIn ? 'My Account' : 'Sign In'}">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-user" style="display: block; margin: 0 auto; color: inherit;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </a>
            <a href="cart.html" class="icon-btn" aria-label="Shopping Cart" title="Shopping Cart" style="position: relative;">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-shopping-cart" style="display: block; margin: 0 auto; color: inherit;"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              <span class="badge-count" id="cart-badge" style="position: absolute; top: -5px; right: -5px; background: var(--soft-gold); color: var(--forest-green); font-size: 0.65rem; font-weight: 700; border-radius: 50%; width: 15px; height: 15px; display: flex; align-items: center; justify-content: center; line-height: 1;">0</span>
            </a>
            <div class="mobile-nav-toggle" id="mobile-toggle" style="cursor: pointer; font-size: 1.25rem;">
              <span>☰</span>
            </div>
          </div>
        </div>
      </header>
    `;

    // Highlight active link
    const pagePath = window.location.pathname;
    const pageName = pagePath.substring(pagePath.lastIndexOf("/") + 1);
    
    if (pageName === "index.html" || pageName === "") {
      document.getElementById("nav-home")?.classList.add("active");
    } else if (pageName === "shop.html" || pageName === "product.html") {
      document.getElementById("nav-shop")?.classList.add("active");
    } else if (pageName === "bundles.html") {
      document.getElementById("nav-bundles")?.classList.add("active");
    } else if (pageName === "about.html") {
      document.getElementById("nav-about")?.classList.add("active");
    } else if (pageName === "contact.html") {
      document.getElementById("nav-contact")?.classList.add("active");
    } else if (pageName === "dashboard.html") {
      document.getElementById("nav-account")?.classList.add("active");
    } else if (pageName === "login.html") {
      document.getElementById("nav-login")?.classList.add("active");
    }

    // Sticky Scroll Action
    const headerEl = document.querySelector(".header");
    window.addEventListener("scroll", () => {
      if (window.scrollY > 50) {
        headerEl.classList.add("scrolled");
      } else {
        headerEl.classList.remove("scrolled");
      }
    });

    // Mobile Toggle Action
    const mobileToggle = document.getElementById("mobile-toggle");
    const navMenu = document.getElementById("nav-menu");
    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        mobileToggle.innerHTML = navMenu.classList.contains("active") ? "✕" : "☰";
      });
    }
  }

  if (footerContainer) {
    footerContainer.innerHTML = `
      <footer style="background-color: var(--forest-green); color: var(--cream-white); padding: 5rem 0 2rem; border-top: 1px solid rgba(197, 168, 128, 0.15);">
        <div class="container" style="display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 3rem; margin-bottom: 4rem;">
          
          <!-- Column 1: Brand Info -->
          <div>
            <img src="velra-logo.png" alt="Velra Herbal Logo" style="height: 50px; margin-bottom: 1.5rem; filter: brightness(1.2);">
            <p style="font-size: 0.85rem; opacity: 0.8; margin-bottom: 1.5rem; line-height: 1.7; max-width: 280px;">
              Guided Herbal Wellness. Experience premium Ayurvedic skincare and haircare crafted through traditional wisdom and high modern quality standards.
            </p>
            <div style="display: flex; gap: 1rem;">
              <a href="https://www.instagram.com/velra_herbal/" target="_blank" style="background-color: rgba(255,255,255,0.05); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: var(--transition-snap);">📸</a>
              <a href="https://whatsapp.com/channel/0029Vb843MAChq6W31Yk0E1J" target="_blank" style="background-color: rgba(255,255,255,0.05); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: var(--transition-snap);">💬</a>
            </div>
          </div>

          <!-- Column 2: Quick Links -->
          <div>
            <h4 style="font-family: var(--font-heading); color: var(--soft-gold); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 1.5rem; border-bottom: 1.5px solid var(--soft-gold-dark); padding-bottom: 0.5rem; display: inline-block;">Quick Links</h4>
            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.8rem; font-size: 0.85rem;">
              <li><a href="index.html" style="opacity: 0.85; transition: var(--transition-snap);" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Home</a></li>
              <li><a href="shop.html" style="opacity: 0.85; transition: var(--transition-snap);" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Shop All</a></li>
              <li><a href="bundles.html" style="opacity: 0.85; transition: var(--transition-snap);" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Combo Offers</a></li>
              <li><a href="about.html" style="opacity: 0.85; transition: var(--transition-snap);" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">About Our Brand</a></li>
              <li><a href="contact.html" style="opacity: 0.85; transition: var(--transition-snap);" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Contact Support</a></li>
            </ul>
          </div>

          <!-- Column 3: Legal Policy -->
          <div>
            <h4 style="font-family: var(--font-heading); color: var(--soft-gold); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 1.5rem; border-bottom: 1.5px solid var(--soft-gold-dark); padding-bottom: 0.5rem; display: inline-block;">Policies</h4>
            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.8rem; font-size: 0.85rem;">
              <li><a href="privacy-policy.html" style="opacity: 0.85;" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Privacy Policy</a></li>
              <li><a href="terms-and-conditions.html" style="opacity: 0.85;" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Terms & Conditions</a></li>
              <li><a href="shipping-policy.html" style="opacity: 0.85;" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Shipping Policy</a></li>
              <li><a href="refund-policy.html" style="opacity: 0.85;" onmouseover="this.style.color='var(--soft-gold)'" onmouseout="this.style.color='inherit'">Refund Policy</a></li>
            </ul>
          </div>

          <!-- Column 4: Contact details & QR -->
          <div>
            <h4 style="font-family: var(--font-heading); color: var(--soft-gold); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 1.5rem; border-bottom: 1.5px solid var(--soft-gold-dark); padding-bottom: 0.5rem; display: inline-block;">Official Info</h4>
            <div style="font-size: 0.85rem; opacity: 0.85; display: flex; flex-direction: column; gap: 0.8rem; line-height: 1.6;">
              <p>📍 <strong>Velra Herbals</strong><br>Tamil Nadu, India</p>
              <p>📞 <strong>Care:</strong> +91 6382210927</p>
              <p>✉️ <strong>Email:</strong> <a href="mailto:velraherbals@gmail.com" style="text-decoration: underline;">velraherbals@gmail.com</a></p>
              <div style="display: flex; align-items: center; gap: 0.75rem; background-color: rgba(255,255,255,0.05); padding: 0.5rem 1rem; border-radius: 4px; margin-top: 0.5rem; width: fit-content; border: 1.5px solid var(--soft-gold);">
                <img src="Velra_Herbal_QR.png" alt="Velra Herbal QR" style="width: 40px; height: 40px; object-fit: contain; background: white; padding: 2px;">
                <div>
                  <span style="font-size: 0.65rem; display: block; font-weight: 700; letter-spacing: 1px; color: var(--soft-gold);">WHATSAPP CHAT</span>
                  <span style="font-size: 0.6rem; opacity: 0.7; display: block;">Scan QR to Connect</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div class="container" style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1.5rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; opacity: 0.7;">
          <p>© 2026 Velra Herbal. All Rights Reserved. Made in India.</p>
          <div style="display: flex; gap: 1rem;">
            <span>🌿 100% Cruelty Free</span>
            <span>⭐ Handcrafted Purity</span>
          </div>
        </div>
      </footer>
    `;
  }
  updateHeaderBadges();
  injectFloatingWhatsApp();
}

function updateHeaderBadges() {
  const cartBadge = document.getElementById("cart-badge");
  if (cartBadge) {
    cartBadge.textContent = getCartCount();
  }
}

function injectFloatingWhatsApp() {
  let waBtn = document.querySelector(".whatsapp-floating");
  if (!waBtn) {
    waBtn = document.createElement("a");
    waBtn.className = "whatsapp-floating";
    waBtn.href = "https://wa.me/916382210927?text=Hello%20Velra%20Herbal!%20I%20would%20love%20to%20learn%20more%20about%20your%20guided%20herbal%20wellness%20and%20natural%20packs.";
    waBtn.target = "_blank";
    waBtn.setAttribute("aria-label", "WhatsApp Connect");
    waBtn.innerHTML = `<span style="display:block; transform: translateY(-1px);">💬</span>`;
    document.body.appendChild(waBtn);
  }
}

// --- 3D MATTE POUCH MOCKUP BUILDER ---
function buildPouchMockupHTML(productId, imgFront, imgBack, name) {
  return `
    <div class="pouch-wrapper" id="pouch-wrap-${productId}">
      <div class="pouch-card-inner">
        <!-- Front side of pouch -->
        <div class="pouch-front">
          <div class="pouch-body">
            <img src="${imgFront}" class="pouch-art" alt="${name} Front Package">
            <div class="pouch-matte-overlay"></div>
            <div class="pouch-matte-sheen"></div>
            <div class="pouch-seal-line"></div>
            <div class="pouch-zip-line"></div>
            <div class="pouch-gusset-shadow"></div>
          </div>
          <div class="pouch-badge">Front</div>
          <div class="pouch-flip-btn" onclick="event.stopPropagation(); flipPouch('${productId}')" title="Flip to Back View">🔄</div>
        </div>
        <!-- Back side of pouch -->
        <div class="pouch-back">
          <div class="pouch-body">
            <img src="${imgBack}" class="pouch-art" alt="${name} Back Package">
            <div class="pouch-matte-overlay"></div>
            <div class="pouch-matte-sheen"></div>
            <div class="pouch-seal-line"></div>
            <div class="pouch-zip-line"></div>
            <div class="pouch-gusset-shadow"></div>
          </div>
          <div class="pouch-badge" style="background-color: var(--forest-green); color: var(--soft-gold);">Back</div>
          <div class="pouch-flip-btn" onclick="event.stopPropagation(); flipPouch('${productId}')" title="Flip to Front View">🔄</div>
        </div>
      </div>
      <div class="pouch-floor-shadow"></div>
    </div>
  `;
}

// Action to Flip Pouch
function flipPouch(productId) {
  const el = document.getElementById(`pouch-wrap-${productId}`);
  if (el) {
    el.classList.toggle("flipped");
  }
}

// --- HYDRATION FOR HOME PAGE ---
function hydrateHomePage() {
  const bestsellersGrid = document.getElementById("home-bestsellers-grid");
  if (!bestsellersGrid) return;

  bestsellersGrid.innerHTML = "";

  // Get first 3 products from database
  const list = Object.values(PRODUCTS).slice(0, 3);

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      ${buildPouchMockupHTML(p.id, p.imgFront, p.imgBack, p.name)}
      <div class="product-card-info">
        <span class="product-card-cat">${p.category} care</span>
        <h3 class="product-card-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="product-card-price">₹${p.price}</div>
        <div class="product-card-actions">
          <button class="btn btn-primary" onclick="addToCart('${p.id}', 1, false)">Add to Cart</button>
          <button class="btn-wishlist" onclick="toggleWishlist('${p.id}', false)">❤️</button>
        </div>
      </div>
    `;
    bestsellersGrid.appendChild(card);
  });
}

// --- HYDRATION FOR SHOP GRID ---
function hydrateShopPage() {
  const shopGrid = document.getElementById("shop-products-grid");
  if (!shopGrid) return;

  const searchInput = document.getElementById("shop-search-input");
  const sortSelect = document.getElementById("shop-sort-select");
  const categoryFilters = document.querySelectorAll(".category-btn");
  
  let currentCategory = "all";
  let searchQuery = "";
  let currentSort = "default";

  // Hydration worker
  function render() {
    shopGrid.innerHTML = "";
    
    // Filter and combine individual and combos
    const allProducts = [
      ...Object.values(PRODUCTS).map(p => ({ ...p, isCombo: false })),
      ...Object.values(COMBOS).map(c => ({ ...c, isCombo: true }))
    ];

    let filtered = allProducts.filter(item => {
      // Category Match
      const matchesCategory = currentCategory === "all" || item.category === currentCategory;
      // Search Match
      const matchesSearch = item.name.toLowerCase().includes(searchQuery) ||
                            (item.tagline && item.tagline.toLowerCase().includes(searchQuery)) ||
                            (item.ingredients && item.ingredients.some(i => i.toLowerCase().includes(searchQuery)));
      
      return matchesCategory && matchesSearch;
    });

    // Sorting
    if (currentSort === "price-asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === "name-asc") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (filtered.length === 0) {
      shopGrid.innerHTML = `<div style="grid-column: 1/-1; padding: 4rem 1rem; text-align: center; color: var(--text-muted);">
        <p style="font-size: 1.5rem; font-family: var(--font-heading); margin-bottom: 0.5rem;">No Products Found</p>
        <p style="font-size: 0.9rem;">We couldn't find anything matching your filters. Try a different search query!</p>
      </div>`;
      return;
    }

    filtered.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";
      
      // Stand up pouch visual HTML
      let pouchHTML = "";
      if (p.isCombo) {
        // Combos are displayed using overlapping stacks or their logo
        pouchHTML = `
          <div class="pouch-wrapper" style="width: 250px; height: 380px;">
            <div class="pouch-card-inner">
              <div class="pouch-front">
                <div class="pouch-body" style="border-radius: 0;">
                  <img src="brand-banner.png" class="pouch-art" style="object-fit: cover; opacity: 0.85;" alt="${p.name}">
                  <div style="position: absolute; top:0; left:0; width:100%; height:100%; background: linear-gradient(360deg, rgba(11,43,27,0.95) 0%, rgba(11,43,27,0.3) 100%); z-index:2;"></div>
                  <div style="position: absolute; bottom: 30px; left: 15px; right: 15px; color: white; text-align: center; z-index:3;">
                    <span style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 500; display: block; border-bottom: 1.5px solid var(--soft-gold); padding-bottom: 0.5rem; margin-bottom: 0.5rem;">${p.name}</span>
                    <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--soft-gold); letter-spacing: 1px;">🌿 COMBO SET</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="pouch-floor-shadow"></div>
          </div>
        `;
      } else {
        pouchHTML = buildPouchMockupHTML(p.id, p.imgFront, p.imgBack, p.name);
      }

      card.innerHTML = `
        ${pouchHTML}
        <div class="product-card-info">
          <span class="product-card-cat">${p.isCombo ? "Premium Combo" : p.category + " care"}</span>
          <h3 class="product-card-title">
            <a href="${p.isCombo ? 'bundles.html' : 'product.html?id=' + p.id}">${p.name}</a>
          </h3>
          <div class="product-card-price">₹${p.price}</div>
          <div class="product-card-actions">
            <button class="btn btn-primary" onclick="addToCart('${p.id}', 1, ${p.isCombo})">Add to Cart</button>
            <button class="btn-wishlist" onclick="toggleWishlist('${p.id}', ${p.isCombo})" aria-label="Add to Wishlist">❤️</button>
          </div>
          <a href="#" onclick="event.preventDefault(); openQuickView('${p.id}', ${p.isCombo})" style="font-size:0.75rem; margin-top:0.8rem; font-weight:600; text-transform:uppercase; letter-spacing:1px; color: var(--soft-gold-dark);">Quick View</a>
        </div>
      `;
      shopGrid.appendChild(card);
    });

    // Count updates
    const countEl = document.getElementById("shop-product-count");
    if (countEl) {
      countEl.textContent = `${filtered.length} products found`;
    }
  }

  // Bind Events
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSort = e.target.value;
      render();
    });
  }

  categoryFilters.forEach(btn => {
    btn.addEventListener("click", () => {
      categoryFilters.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.getAttribute("data-category");
      render();
    });
  });

  render();
}

// --- HYDRATION FOR SINGLE PRODUCT DETAILS PAGE ---
function hydrateProductDetailsPage() {
  const detailGrid = document.getElementById("single-product-container");
  if (!detailGrid) return;

  // Extract ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  let productId = urlParams.get("id");

  // Fallback to glow-face if invalid
  if (!productId || !PRODUCTS[productId]) {
    productId = "glow-face";
  }

  const p = PRODUCTS[productId];
  
  // Renders the single product page
  detailGrid.innerHTML = `
    <div class="product-details-grid container">
      <!-- Left side: 3D matte pouch interactive viewer -->
      <div class="pouch-detail-viewer">
        <div class="viewer-pouch-area">
          ${buildPouchMockupHTML(p.id, p.imgFront, p.imgBack, p.name)}
        </div>
        <div class="viewer-controls">
          <button class="viewer-btn active" id="btn-view-front" onclick="setViewSide('${p.id}', 'front')">Front Side</button>
          <button class="viewer-btn" id="btn-view-back" onclick="setViewSide('${p.id}', 'back')">Back Side</button>
        </div>
        <p style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1px; opacity:0.7;">✨ Interactive matte stand-up ziplock pouch</p>
      </div>

      <!-- Right side: details and e-commerce transactions -->
      <div>
        <span class="p-badge">${p.category} care</span>
        <h1 class="p-title">${p.name}</h1>
        
        <div class="p-rating">
          ⭐⭐⭐⭐⭐ <span>(${p.reviews} customer reviews)</span>
        </div>

        <div class="p-price-row">
          <div class="p-price">₹${p.price}</div>
          <div class="p-weight">Net weight: ${p.weight}</div>
        </div>

        <p class="p-desc">${p.description}</p>

        <div class="purchase-area">
          <div class="qty-selector">
            <div class="qty-btn" onclick="adjustDetailQty(-1)">-</div>
            <input type="number" class="qty-input" id="detail-qty" value="1" min="1">
            <div class="qty-btn" onclick="adjustDetailQty(1)">+</div>
          </div>
          <button class="btn btn-primary" onclick="addDetailToCart('${p.id}')">Add to Cart</button>
          <button class="btn btn-gold" onclick="buyDetailNow('${p.id}')">Buy Now</button>
        </div>

        <!-- Detail Tabs -->
        <div class="tabs-wrapper">
          <div class="tabs-nav">
            <button class="tab-nav-btn active" id="nav-tab-ingredients" onclick="switchDetailTab('ingredients')">Ingredients</button>
            <button class="tab-nav-btn" id="nav-tab-benefits" onclick="switchDetailTab('benefits')">Benefits</button>
            <button class="tab-nav-btn" id="nav-tab-usage" onclick="switchDetailTab('usage')">Usage Instructions</button>
            <button class="tab-nav-btn" id="nav-tab-safety" onclick="switchDetailTab('safety')">Safety & Core</button>
          </div>
          
          <div class="tab-content-panel active" id="panel-tab-ingredients">
            <h3 style="font-family: var(--font-heading); color: var(--forest-green); font-size:1.15rem; margin-bottom:1rem;">Natural Ingredients Blend</h3>
            <ul style="line-height:1.8;">
              ${p.ingredients.map(ing => `<li><strong>${ing}</strong> - Pure natural botanical extract.</li>`).join("")}
            </ul>
          </div>
          
          <div class="tab-content-panel" id="panel-tab-benefits">
            <h3 style="font-family: var(--font-heading); color: var(--forest-green); font-size:1.15rem; margin-bottom:1rem;">Daily Key Benefits</h3>
            <ul style="line-height:1.8;">
              ${p.benefits.map(ben => `<li>${ben}</li>`).join("")}
            </ul>
          </div>
          
          <div class="tab-content-panel" id="panel-tab-usage">
            <h3 style="font-family: var(--font-heading); color: var(--forest-green); font-size:1.15rem; margin-bottom:1rem;">How to Apply</h3>
            <p style="line-height:1.8;">${p.usage}</p>
          </div>

          <div class="tab-content-panel" id="panel-tab-safety">
            <h3 style="font-family: var(--font-heading); color: var(--forest-green); font-size:1.15rem; margin-bottom:1rem;">Important Product Details</h3>
            <table style="width:100%; border-collapse:collapse; font-size:0.9rem; line-height:1.8;">
              <tr style="border-bottom: 1px solid var(--light-earth);"><td style="padding:0.6rem 0; font-weight:700;">Best Before</td><td style="padding:0.6rem 0;">6 Months from Manufacturing Date</td></tr>
              <tr style="border-bottom: 1px solid var(--light-earth);"><td style="padding:0.6rem 0; font-weight:700;">Storage</td><td style="padding:0.6rem 0;">Store in a cool and dry place away from direct sunlight.</td></tr>
              <tr style="border-bottom: 1px solid var(--light-earth);"><td style="padding:0.6rem 0; font-weight:700;">Caution</td><td style="padding:0.6rem 0; color:#D32F2F;">For external use only. Patch test recommended before regular use. Do not apply on sensitive or irritated skin.</td></tr>
              <tr style="border-bottom: 1px solid var(--light-earth);"><td style="padding:0.6rem 0; font-weight:700;">Country of Origin</td><td style="padding:0.6rem 0;">Made in India 🇮🇳</td></tr>
            </table>
            <p style="font-size:0.75rem; opacity:0.7; margin-top:1.5rem; line-height:1.4;">
              *Formulated completely without added parabens and sulfates. This organic product is designed to support healthy-looking hair and skin and is not intended to treat or cure any medical condition.
            </p>
          </div>
        </div>

      </div>
    </div>
  `;

  // Hydrate Related products
  hydrateRelatedProducts(p.category, p.id);
}

// Side click flips
window.setViewSide = function(productId, side) {
  const pWrap = document.getElementById(`pouch-wrap-${productId}`);
  const btnF = document.getElementById("btn-view-front");
  const btnB = document.getElementById("btn-view-back");

  if (!pWrap) return;

  if (side === "front") {
    pWrap.classList.remove("flipped");
    btnF?.classList.add("active");
    btnB?.classList.remove("active");
  } else {
    pWrap.classList.add("flipped");
    btnB?.classList.add("active");
    btnF?.classList.remove("active");
  }
};

window.adjustDetailQty = function(amount) {
  const qtyEl = document.getElementById("detail-qty");
  if (qtyEl) {
    let val = parseInt(qtyEl.value) + amount;
    if (val < 1) val = 1;
    qtyEl.value = val;
  }
};

window.addDetailToCart = function(productId) {
  const qtyEl = document.getElementById("detail-qty");
  if (qtyEl) {
    const qty = parseInt(qtyEl.value);
    addToCart(productId, qty, false);
  }
};

window.buyDetailNow = function(productId) {
  const qtyEl = document.getElementById("detail-qty");
  if (qtyEl) {
    const qty = parseInt(qtyEl.value);
    // Add to cart first
    addToCart(productId, qty, false);
    // Go to checkout
    window.location.href = "checkout.html";
  }
};

window.switchDetailTab = function(tabId) {
  const tabs = ["ingredients", "benefits", "usage", "safety"];
  
  tabs.forEach(t => {
    document.getElementById(`nav-tab-${t}`)?.classList.remove("active");
    document.getElementById(`panel-tab-${t}`)?.classList.remove("active");
  });

  document.getElementById(`nav-tab-${tabId}`)?.classList.add("active");
  document.getElementById(`panel-tab-${tabId}`)?.classList.add("active");
};

function hydrateRelatedProducts(category, currentId) {
  const grid = document.getElementById("related-products-grid");
  if (!grid) return;

  grid.innerHTML = "";
  
  // Filter products sharing category
  const related = Object.values(PRODUCTS).filter(p => p.category === category && p.id !== currentId).slice(0, 3);

  related.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      ${buildPouchMockupHTML(p.id, p.imgFront, p.imgBack, p.name)}
      <div class="product-card-info">
        <span class="product-card-cat">${p.category} care</span>
        <h3 class="product-card-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="product-card-price">₹${p.price}</div>
        <button class="btn btn-primary" onclick="addToCart('${p.id}', 1, false)">Add to Cart</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// --- HYDRATION FOR CART PAGE ---
function hydrateCartPage() {
  const cartTableWrapper = document.getElementById("cart-page-content");
  if (!cartTableWrapper) return;

  if (Cart.length === 0) {
    cartTableWrapper.innerHTML = `
      <div class="cart-empty-message">
        <div class="cart-empty-icon">🛒</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size:2rem; margin-bottom:1rem;">Your Cart is Empty</h2>
        <p style="color:var(--text-muted); margin-bottom:2.5rem; max-width:400px; margin-left:auto; margin-right:auto;">
          Start exploring Velra Herbal's luxury organic face packs and rich botanical hair enhancers to nourish your self-care routine.
        </p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  // Left layout: cart table items
  let leftHTML = `
    <div class="cart-table-wrapper">
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product Details</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
  `;

  Cart.forEach(item => {
    let imgHTML = "";
    if (item.isCombo) {
      imgHTML = `<div class="cart-item-thumb" style="background-color: var(--forest-green); border-radius:0;"><img src="brand-banner.png" style="object-fit:cover; width:100%; height:100%;"></div>`;
    } else {
      imgHTML = `<img src="${item.image}" class="cart-item-thumb" alt="${item.name}">`;
    }

    leftHTML += `
      <tr>
        <td>
          <div class="cart-item-info">
            ${imgHTML}
            <div>
              <h3 class="cart-item-name">${item.name}</h3>
              <span class="cart-item-weight">${item.weight}</span>
              <button class="cart-remove-btn" onclick="removeFromCartAndReload('${item.id}', ${item.isCombo})">🗑️ Remove</button>
            </div>
          </div>
        </td>
        <td>₹${item.price}</td>
        <td>
          <div class="qty-selector" style="height:36px; width:fit-content;">
            <div class="qty-btn" style="width:30px;" onclick="adjustCartPageQty('${item.id}', ${item.isCombo}, -1)">-</div>
            <input type="number" class="qty-input" style="width:30px; font-size:0.85rem;" id="qty-${item.id}-${item.isCombo}" value="${item.quantity}" readonly>
            <div class="qty-btn" style="width:30px;" onclick="adjustCartPageQty('${item.id}', ${item.isCombo}, 1)">+</div>
          </div>
        </td>
        <td style="font-weight:700; color:var(--forest-green);">₹${item.price * item.quantity}</td>
      </tr>
    `;
  });

  leftHTML += `
        </tbody>
      </table>
      
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:2rem;">
        <a href="shop.html" class="btn btn-secondary" style="font-size:0.75rem; padding:0.8rem 1.5rem;">← Continue Shopping</a>
        <button class="btn btn-secondary" style="font-size:0.75rem; padding:0.8rem 1.5rem;" onclick="clearCartAndReload()">Empty Cart</button>
      </div>
    </div>
  `;

  // Right layout: totals summary
  const subtotal = getCartSubtotal();
  const shippingCharge = subtotal >= 499 ? 0 : 40;
  const grandTotal = subtotal + shippingCharge;

  let rightHTML = `
    <div class="cart-summary-card">
      <h3 class="summary-title">Order Summary</h3>
      
      <div class="summary-row">
        <span>Cart Subtotal</span>
        <span style="font-weight:600;">₹${subtotal}</span>
      </div>
      
      <div class="summary-row">
        <span>Shipping (Standard)</span>
        <span>${shippingCharge === 0 ? '<strong style="color:#1E6B54;">FREE</strong>' : '₹' + shippingCharge}</span>
      </div>
      
      ${shippingCharge > 0 ? `
        <div style="background-color:#E2ECE9; color:#1E6B54; font-size:0.75rem; padding:0.6rem 1rem; border-radius:4px; font-weight:600; line-height:1.4;">
          💡 Add <strong>₹${499 - subtotal}</strong> more to your cart to unlock <strong>FREE SHIPPING</strong>!
        </div>
      ` : `
        <div style="background-color:#E2ECE9; color:#1E6B54; font-size:0.75rem; padding:0.6rem 1rem; border-radius:4px; font-weight:600; text-align:center;">
          🎉 You've unlocked FREE standard shipping!
        </div>
      `}

      <div class="summary-row total">
        <span>Total Amount</span>
        <span>₹${grandTotal}</span>
      </div>

      <a href="checkout.html" class="btn btn-primary" style="margin-top:1rem; width:100%; text-align:center;">Secure Checkout</a>
      
      <div style="display:flex; justify-content:center; align-items:center; gap:0.5rem; font-size:0.75rem; opacity:0.7; margin-top:0.5rem;">
        🔒 Safe & Secure SSL Transactions
      </div>
    </div>
  `;

  // Inject full grid
  cartTableWrapper.innerHTML = `
    <div style="display:grid; grid-template-columns: 1.3fr 0.7fr; gap:3rem;">
      ${leftHTML}
      ${rightHTML}
    </div>
  `;
}

window.removeFromCartAndReload = function(id, isCombo) {
  removeFromCart(id, isCombo);
  hydrateCartPage();
};

window.clearCartAndReload = function() {
  Cart = [];
  saveCart();
  hydrateCartPage();
};

window.adjustCartPageQty = function(id, isCombo, amount) {
  const item = Cart.find(i => i.id === id && i.isCombo === isCombo);
  if (item) {
    let newQty = item.quantity + amount;
    updateCartQuantity(id, isCombo, newQty);
    hydrateCartPage();
  }
};

// --- HYDRATION FOR CHECKOUT PAGE ---
function hydrateCheckoutPage() {
  const summaryList = document.getElementById("checkout-summary-items");
  if (!summaryList) return;

  summaryList.innerHTML = "";

  if (Cart.length === 0) {
    summaryList.innerHTML = `<div style="text-align:center; padding:2rem 0;">No items inside cart. <a href="shop.html" style="text-decoration:underline;">Shop now</a></div>`;
    return;
  }

  Cart.forEach(item => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justify = "space-between";
    row.style.alignItems = "center";
    row.style.marginBottom = "1.25rem";
    row.style.fontSize = "0.9rem";
    row.innerHTML = `
      <div style="display:flex; align-items:center; gap:1rem;">
        <span style="font-weight:700; background-color:var(--forest-green); color:var(--cream-white); width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.75rem;">${item.quantity}</span>
        <span>${item.name}</span>
      </div>
      <span style="font-weight:600; color:var(--forest-green);">₹${item.price * item.quantity}</span>
    `;
    summaryList.appendChild(row);
  });

  const subtotal = getCartSubtotal();
  const shippingCharge = subtotal >= 499 ? 0 : 40;
  const grandTotal = subtotal + shippingCharge;

  document.getElementById("chk-subtotal").textContent = `₹${subtotal}`;
  document.getElementById("chk-shipping").innerHTML = shippingCharge === 0 ? '<span style="color:#1E6B54; font-weight:700;">FREE</span>' : `₹${shippingCharge}`;
  document.getElementById("chk-grand").textContent = `₹${grandTotal}`;
  document.getElementById("rzp-total-amt").textContent = `₹${grandTotal}`;

  // Autofill shipping details if customer is logged in
  const customerToken = localStorage.getItem("velra_customer_token");
  if (customerToken) {
    // 1. Fetch profile for general fallback details
    fetch(`${API_BASE_URL}/api/v1/customers/profile`, {
      headers: { "Authorization": `Bearer ${customerToken}` }
    })
    .then(res => res.json())
    .then(result => {
      if (result && result.status === "success") {
        const c = result.data;
        const nameParts = (c.name || "").trim().split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        const shipFirstEl = document.getElementById("ship-first");
        const shipLastEl = document.getElementById("ship-last");
        const shipEmailEl = document.getElementById("ship-email");
        const shipPhoneEl = document.getElementById("ship-phone");
        const shipAddrEl = document.getElementById("ship-addr");
        const shipStateEl = document.getElementById("ship-state");

        if (shipFirstEl && !shipFirstEl.value) shipFirstEl.value = firstName;
        if (shipLastEl && !shipLastEl.value) shipLastEl.value = lastName;
        if (shipEmailEl && !shipEmailEl.value) shipEmailEl.value = c.email || "";
        if (shipPhoneEl && !shipPhoneEl.value && c.phone) shipPhoneEl.value = c.phone;
        if (shipStateEl && !shipStateEl.value && c.state) shipStateEl.value = c.state;
        if (shipAddrEl && !shipAddrEl.value && c.address) shipAddrEl.value = c.address;
      }
    })
    .catch(err => console.error("Error fetching customer profile for checkout:", err));

    // 2. Fetch address book to get default shipping destination (highest priority)
    fetch(`${API_BASE_URL}/api/v1/customers/addresses`, {
      headers: { "Authorization": `Bearer ${customerToken}` }
    })
    .then(res => res.json())
    .then(result => {
      if (result && result.status === "success" && result.data.length > 0) {
        const defaultAddr = result.data.find(a => a.is_default) || result.data[0];
        if (defaultAddr) {
          const nameParts = (defaultAddr.name || "").trim().split(/\s+/);
          const firstName = nameParts[0] || "";
          const lastName = nameParts.slice(1).join(" ") || "";

          const shipFirstEl = document.getElementById("ship-first");
          const shipLastEl = document.getElementById("ship-last");
          const shipPhoneEl = document.getElementById("ship-phone");
          const shipAddrEl = document.getElementById("ship-addr");
          const shipCityEl = document.getElementById("ship-city");
          const shipStateEl = document.getElementById("ship-state");
          const shipPinEl = document.getElementById("ship-pin");

          if (shipFirstEl) shipFirstEl.value = firstName;
          if (shipLastEl) shipLastEl.value = lastName;
          if (shipPhoneEl) shipPhoneEl.value = defaultAddr.phone || "";
          if (shipAddrEl) shipAddrEl.value = defaultAddr.address_line || "";
          if (shipCityEl) shipCityEl.value = defaultAddr.city || "";
          if (shipStateEl) shipStateEl.value = defaultAddr.state || "";
          if (shipPinEl) shipPinEl.value = defaultAddr.postal_code || "";
        }
      }
    })
    .catch(err => console.error("Error fetching customer addresses for checkout:", err));
  }
}

// --- MOCK RAZORPAY & CHECKOUT INTERACTIONS ---
window.selectPaymentOption = function(optionId) {
  const cards = document.querySelectorAll(".payment-option-card");
  cards.forEach(c => c.classList.remove("active"));

  const targetCard = document.getElementById(`pay-card-${optionId}`);
  if (targetCard) {
    targetCard.classList.add("active");
    const radio = targetCard.querySelector(".payment-radio");
    if (radio) radio.checked = true;
  }
};

let currentOrderData = null;
let currentRzpOrderData = null;

window.triggerPaymentFlow = async function(event) {
  event.preventDefault();

  // Validate form fields
  const formInputs = document.querySelectorAll(".checkout-form-box input[required]");
  let valid = true;
  formInputs.forEach(input => {
    if (!input.value.trim()) {
      input.style.borderColor = "#D32F2F";
      valid = false;
    } else {
      input.style.borderColor = "var(--light-earth)";
    }
  });

  if (!valid) {
    showToast("⚠️ Please fill in all required shipping fields.");
    return;
  }

  // Capture cart details
  const cartSnapshot = JSON.parse(localStorage.getItem("velra_cart")) || [];
  const orderItems = cartSnapshot.length > 0 ? cartSnapshot : [...Cart];

  if (orderItems.length === 0) {
    showToast("⚠️ Your cart is empty. Add products before placing an order.");
    return;
  }

  // Calculate totals
  const subtotal = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shipping = subtotal >= 499 ? 0 : 40;
  const grandTotal = subtotal + shipping;

  // Retrieve customer info
  const first = document.getElementById("ship-first")?.value || "Customer";
  const last = document.getElementById("ship-last")?.value || "";
  const addr = document.getElementById("ship-addr")?.value || "N/A";
  const city = document.getElementById("ship-city")?.value || "N/A";
  const state = document.getElementById("ship-state")?.value || "Tamil Nadu";
  const pin = document.getElementById("ship-pin")?.value || "N/A";
  const phone = document.getElementById("ship-phone")?.value || "N/A";
  const email = document.getElementById("ship-email")?.value || "customer@velraherbal.com";

  // Check payment choice
  const activePaymentCard = document.querySelector(".payment-option-card.active");
  const paymentType = activePaymentCard ? activePaymentCard.id : "";

  if (paymentType === "pay-card-razorpay") {
    // Razorpay Flow
    showToast("🔄 Preparing secure payment checkout...");
    try {
      // 1. Create order in DB with 'Razorpay' and 'Pending'
      const orderPayload = {
        customer: {
          name: `${first} ${last}`.trim(),
          email,
          phone,
          address: `${addr}, ${city}, ${state} - ${pin}`,
          state
        },
        items: orderItems.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          weight: item.weight || '25g',
          isCombo: item.isCombo || false
        })),
        subtotal,
        shipping,
        total: grandTotal,
        paymentMethod: "Razorpay"
      };

      const orderResponse = await fetch(`${API_BASE_URL}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const orderResult = await orderResponse.json();

      if (orderResult.status !== 'success') {
        throw new Error(orderResult.message || 'Failed to initialize order');
      }

      currentOrderData = orderResult.data;

      // 2. Create Razorpay payment order
      const paymentResponse = await fetch(`${API_BASE_URL}/api/v1/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: currentOrderData.order_id,
          amount: currentOrderData.total
        })
      });
      const paymentResult = await paymentResponse.json();

      if (paymentResult.status !== 'success') {
        throw new Error(paymentResult.message || 'Failed to initialize Razorpay checkout');
      }

      currentRzpOrderData = paymentResult.data;

      // 3. Show Razorpay simulation overlay
      const rzpTotalText = document.getElementById("rzp-total-amt");
      if (rzpTotalText) {
        rzpTotalText.innerText = "₹" + currentOrderData.total;
      }
      
      const rzpOverlay = document.getElementById("razorpay-payment-overlay");
      if (rzpOverlay) {
        rzpOverlay.style.display = "flex";
      }
    } catch (error) {
      console.error(error);
      showToast("❌ Checkout failed: " + error.message);
    }
  } else {
    // COD Flow
    showToast("🔄 Placing order...");
    try {
      const orderPayload = {
        customer: {
          name: `${first} ${last}`.trim(),
          email,
          phone,
          address: `${addr}, ${city}, ${state} - ${pin}`,
          state
        },
        items: orderItems.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          weight: item.weight || '25g',
          isCombo: item.isCombo || false
        })),
        subtotal,
        shipping,
        total: grandTotal,
        paymentMethod: "Cash on Delivery"
      };

      const response = await fetch(`${API_BASE_URL}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const result = await response.json();

      if (result.status === 'success') {
        localStorage.setItem("velra_latest_order_id", result.data.order_id);
        
        // Clear shopping cart
        Cart = [];
        saveCart();

        window.location.href = `confirmation.html?orderId=${result.data.order_id}`;
      } else {
        throw new Error(result.message || 'Failed to place COD order');
      }
    } catch (error) {
      console.error(error);
      showToast("❌ Failed to place order: " + error.message);
    }
  }
};

window.closeRazorpayModal = function() {
  const rzpOverlay = document.getElementById("razorpay-payment-overlay");
  if (rzpOverlay) {
    rzpOverlay.style.display = "none";
  }
};

window.payWithMockRazorpay = async function(bankName) {
  closeRazorpayModal();
  showToast("🔄 Verifying transaction...");
  try {
    const verifyPayload = {
      orderId: currentOrderData.order_id,
      razorpayOrderId: currentRzpOrderData.id,
      razorpayPaymentId: 'pay_' + Math.floor(100000 + Math.random() * 900000),
      razorpaySignature: 'sig_' + Math.floor(100000 + Math.random() * 900000),
    };

    const response = await fetch(`${API_BASE_URL}/api/v1/payment/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verifyPayload)
    });
    const result = await response.json();

    if (result.status === 'success') {
      localStorage.setItem("velra_latest_order_id", currentOrderData.order_id);

      // Clear shopping cart
      Cart = [];
      saveCart();

      window.location.href = `confirmation.html?orderId=${currentOrderData.order_id}`;
    } else {
      throw new Error(result.message || 'Payment signature verification failed');
    }
  } catch (error) {
    console.error(error);
    showToast("❌ Payment verification failed: " + error.message);
  }
};

window.submitContactForm = async function(event) {
  event.preventDefault();
  
  const form = event.target;
  const name = form.querySelector('input[type="text"]').value;
  const email = form.querySelector('input[type="email"]').value;
  const message = form.querySelector('textarea').value;

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });
    
    const result = await response.json();
    if (result.status === 'success') {
      showToast("🌿 Message sent successfully! Our team will reach out within 24 hours.");
      form.reset();
    } else {
      throw new Error(result.message || 'Failed to send message');
    }
  } catch (error) {
    console.error(error);
    showToast("❌ Failed to send message. Please try again.");
  }
};

function completeOrder(method) {
  // Deprecated helper kept for compatibility
  console.warn("completeOrder is deprecated, use triggerPaymentFlow instead.");
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- HYDRATION FOR ORDER CONFIRMATION PAGE ---
async function hydrateConfirmationPage() {
  const container = document.getElementById("confirmation-page-container");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  let orderId = urlParams.get("orderId");

  if (!orderId) {
    orderId = localStorage.getItem("velra_latest_order_id");
  }

  if (!orderId) {
    container.innerHTML = `
      <div class="confirmation-card">
        <div class="confirmation-icon" style="background-color: #FEECEB; color: #D32F2F;">✕</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size:2rem; margin-bottom:1rem;">Order Not Found</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">We could not locate this order inside our database index. Try visiting the Shop to complete a checkout.</p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/orders/${orderId}`);
    const result = await response.json();

    if (result.status !== 'success' || !result.data) {
      throw new Error("Order not found");
    }

    const order = result.data;
    const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'long', year: 'numeric'
    });

    container.innerHTML = `
      <div class="confirmation-card">
        <div class="confirmation-icon">✓</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size: 2.2rem; font-weight: 500; margin-bottom: 0.5rem;">Order Confirmed!</h2>
        <p style="color: var(--text-muted); font-size: 0.95rem;">Thank you for your purchase, <strong>${escapeHTML(order.customer_name)}</strong>!</p>
        <p style="color: var(--text-muted); font-size: 0.95rem;">Your herbal wellness packs are being packed at our Tamil Nadu hub.</p>

        <div class="confirmation-details-box">
          <p>📋 <strong>Order Reference ID:</strong> <span style="font-weight: 700; color: var(--soft-gold-dark); float: right;">${order.order_id}</span></p>
          <p>📅 <strong>Order Date:</strong> <span style="float: right;">${orderDate}</span></p>
          <p>💳 <strong>Payment Status:</strong> <span style="float: right; font-weight: 600;">${order.payment_status} (${order.payment_method})</span></p>
          <p>📦 <strong>Delivery Status:</strong> <span style="float: right; color: #1E6B54; font-weight: 600;">${order.order_status}</span></p>
          <p style="margin-top: 1rem; border-top: 1px dashed rgba(0,0,0,0.1); padding-top: 1rem; font-size: 0.9rem;">
            📍 <strong>Shipping Address:</strong><br>
            <span style="color: var(--text-dark); opacity: 0.95;">${escapeHTML(order.customer_address)}</span>
          </p>
        </div>

        <div style="display: flex; gap: 1.25rem; margin-top: 2rem;">
          <a href="invoice.html?orderId=${order.order_id}" class="btn btn-gold" style="flex: 1; text-align: center;">View & Print Invoice</a>
          <a href="shop.html" class="btn btn-secondary" style="flex: 1; text-align: center;">Continue Shopping</a>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `
      <div class="confirmation-card">
        <div class="confirmation-icon" style="background-color: #FEECEB; color: #D32F2F;">✕</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size:2rem; margin-bottom:1rem;">Order Not Found</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">The server could not retrieve order details for Reference ID ${orderId}.</p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
  }
}

// --- HYDRATION FOR INVOICE PAGE ---
async function hydrateInvoicePage() {
  const container = document.getElementById("invoice-page-container");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  let orderId = urlParams.get("orderId");

  if (!orderId) {
    orderId = localStorage.getItem("velra_latest_order_id");
  }

  if (!orderId) {
    container.innerHTML = `
      <div class="confirmation-card" style="margin: 4rem auto;">
        <div class="confirmation-icon" style="background-color: #FEECEB; color: #D32F2F;">✕</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size:2rem; margin-bottom:1rem;">Invoice Not Found</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">The invoice for this purchase could not be retrieved. Ensure cookies are enabled.</p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  try {
    // Call the dedicated invoice endpoint which returns camelCase fields
    // matching the render template (orderId, invoiceNo, paymentStatus, etc.)
    const response = await fetch(`${API_BASE_URL}/api/v1/invoices/${orderId}`);
    const result = await response.json();

    if (result.status !== 'success' || !result.data) {
      throw new Error("Invoice data not found");
    }

    const order = result.data;
    // Use 'date' field from invoice endpoint; fall back to current date if missing
    const orderDate = new Date(order.date || Date.now()).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- GST COMPUTATION CALCULATOR ENGINE ---
    let cgstRow = "";
    let sgstRow = "";
    let igstRow = "";
    let totalTax = 0;
    let taxBreakdownTitle = "";

    const gstEnabled = false; // Set to true to activate standard India tax grids
    if (gstEnabled) {
      const gstin = "33AABCV1029K1Z4";
      const cgstRate = 0.09;
      const sgstRate = 0.09;
      const igstRate = 0.18;
      const shipState = (order.customer.state || "").toLowerCase().trim();
      if (shipState === "tamil nadu" || shipState === "tn" || shipState.includes("tamil")) {
        const cgstAmt = Math.round(order.subtotal * cgstRate);
        const sgstAmt = Math.round(order.subtotal * sgstRate);
        totalTax = cgstAmt + sgstAmt;
        cgstRow = `<div class="tally-row"><span>CGST (${cgstRate * 100}%)</span><span>₹${cgstAmt}</span></div>`;
        sgstRow = `<div class="tally-row"><span>SGST (${sgstRate * 100}%)</span><span>₹${sgstAmt}</span></div>`;
      } else {
        const igstAmt = Math.round(order.subtotal * igstRate);
        totalTax = igstAmt;
        igstRow = `<div class="tally-row"><span>IGST (${igstRate * 100}%)</span><span>₹${igstAmt}</span></div>`;
      }
      taxBreakdownTitle = `<div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; text-align: right;">Merchant GSTIN: ${gstin}</div>`;
    }

    const savedItems = Array.isArray(order.items) ? order.items : [];
    const subtotal = parseFloat(order.subtotal) || 0;
    const shipping = parseFloat(order.shipping) || 0;
    const grandTotal = parseFloat(order.total) || (subtotal + shipping);

    // Generate Items rows
    let itemsHTML = "";
    if (savedItems.length === 0) {
      itemsHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">No items found in this order.</td></tr>`;
    } else {
      savedItems.forEach((item, index) => {
        const unitPrice = parseFloat(item.unit_price) || parseFloat(item.price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        const lineTotal = unitPrice * quantity;
        itemsHTML += `
          <tr>
            <td>${index + 1}</td>
            <td style="font-weight: 600; color: var(--forest-green);">${item.product_name || item.name || 'Unknown Item'}</td>
            <td>${item.weight || '25g'}</td>
            <td>₹${unitPrice.toFixed(0)}</td>
            <td>${quantity}</td>
            <td style="text-align: right; font-weight: 600;">₹${lineTotal.toFixed(0)}</td>
          </tr>
        `;
      });
    }

    container.innerHTML = `
      <!-- Top actions for printing/downloading (no-print) -->
      <div class="invoice-actions-wrapper no-print container" style="max-width: 850px; padding: 0;">
        <a href="confirmation.html?orderId=${order.orderId}" class="btn btn-secondary" style="font-size: 0.75rem; padding: 0.75rem 1.5rem;">← Back to Confirmation</a>
        <div style="display: flex; gap: 1rem;">
          <button class="btn btn-primary" onclick="window.print()" style="font-size: 0.75rem; padding: 0.75rem 1.5rem;">Print Invoice</button>
          <button class="btn btn-gold" onclick="window.print()" style="font-size: 0.75rem; padding: 0.75rem 1.5rem;">Download Invoice (PDF)</button>
        </div>
      </div>

      <!-- The actual physical Invoice Paper Card -->
      <div class="invoice-paper">
        <!-- High-fidelity Watermark background -->
        <div class="invoice-watermark">${order.paymentStatus === 'Paid' ? 'PAID' : 'COD PENDING'}</div>
        
        <!-- Invoice Header Grid -->
        <div class="invoice-header-grid">
          <div>
            <img src="velra-logo.png" alt="Velra Herbal Logo" class="invoice-logo-img">
            <p style="font-size: 0.8rem; opacity: 0.8; line-height: 1.5;">
              <strong>Velra Herbals</strong><br>
              Tamil Nadu, India<br>
              Email: velraherbals@gmail.com | Phone: +91 6382210927
            </p>
          </div>
          
          <div class="invoice-meta-block">
            <span class="invoice-title-text">Invoice</span>
            <span class="invoice-meta-item"><strong>Invoice No:</strong> ${order.invoiceNo}</span>
            <span class="invoice-meta-item"><strong>Order ID:</strong> ${order.orderId}</span>
            <span class="invoice-meta-item"><strong>Date:</strong> ${orderDate}</span>
            <span class="invoice-meta-item"><strong>Payment Status:</strong> <span style="color: ${order.paymentStatus === 'Paid' ? '#1E6B54' : '#D32F2F'}; font-weight: 700;">${order.paymentStatus}</span></span>
            <span class="invoice-meta-item"><strong>Delivery Status:</strong> <span style="font-weight: 700; color: var(--forest-green);">${order.orderStatus}</span></span>
          </div>
        </div>

        <!-- Address Grid -->
        <div class="invoice-addresses-grid">
          <div>
            <h3 class="address-block-title">Billed & Shipped To</h3>
            <div class="address-content">
              <strong>Customer:</strong> ${escapeHTML(order.customer.name)}<br>
              <strong>Email:</strong> ${escapeHTML(order.customer.email)}<br>
              <strong>Phone:</strong> ${escapeHTML(order.customer.phone)}<br>
              <strong>Address:</strong><br>
              ${escapeHTML(order.customer.address)}
            </div>
          </div>
          
          <div>
            <h3 class="address-block-title">Dispatch Hub</h3>
            <div class="address-content">
              <strong>Velra Herbals Warehouse</strong><br>
              State: Tamil Nadu<br>
              Country: India<br>
              Official Support: 6382210927
            </div>
          </div>
        </div>

        <!-- Invoice items Table Grid -->
        <table class="invoice-items-table">
          <thead>
            <tr>
              <th style="width: 50px;">No.</th>
              <th>Product Description</th>
              <th style="width: 100px;">Net Wt</th>
              <th style="width: 100px;">Unit Price</th>
              <th style="width: 80px;">Qty</th>
              <th style="width: 120px; text-align: right;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Tally Summaries Grid -->
        <div class="invoice-tally-grid">
          <!-- Disclaimers / Caution / Conditions -->
          <div class="invoice-terms-notes">
            <strong>Important Wellness Caution:</strong><br>
            For external cosmetic use only. Patch test recommended before regular use. Best before 6 months from manufacturing. This product does not diagnose or cure skin disorders.
          </div>
          
          <!-- Tally Box -->
          <div class="invoice-tally-box">
            <div class="tally-row">
              <span>Cart Subtotal</span>
              <span style="font-weight: 600;">₹${subtotal.toFixed(0)}</span>
            </div>
            
            <div class="tally-row">
              <span>Shipping Charge</span>
              <span>${shipping === 0 ? '<strong style="color: #1E6B54;">FREE</strong>' : '₹' + shipping}</span>
            </div>

            <!-- GST Dynamic Rows (Render if GST is enabled) -->
            ${cgstRow}
            ${sgstRow}
            ${igstRow}

            <div class="tally-row grand-total">
              <span>Grand Total</span>
              <span>₹${(grandTotal + totalTax).toFixed(0)}</span>
            </div>
            
            ${taxBreakdownTitle}
          </div>
        </div>

        <!-- Footer official declarations -->
        <div class="invoice-official-footer">
          <p>This is a computer-generated transaction receipt for your purchases. Standard Terms and Refund Policies apply.</p>
          <p style="font-weight: 600; margin-top: 0.5rem; color: var(--forest-green);">Thank you for trusting Velra Herbal on your guided wellness journey! 🌿</p>
        </div>
      </div>
    `;
  } catch (error) {
    console.error(error);
    container.innerHTML = `
      <div class="confirmation-card" style="margin: 4rem auto;">
        <div class="confirmation-icon" style="background-color: #FEECEB; color: #D32F2F;">✕</div>
        <h2 style="font-family: var(--font-heading); color: var(--forest-green); font-size:2rem; margin-bottom:1rem;">Invoice Not Found</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">The server could not retrieve invoice data for Reference ID ${orderId}.</p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
  }
}

// --- DYNAMIC QUICK VIEW POPUP ---
window.openQuickView = function(productId, isCombo = false) {
  const overlay = document.getElementById("qv-overlay-box");
  const modal = document.getElementById("qv-modal-box");
  if (!overlay || !modal) return;

  const item = isCombo ? COMBOS[productId] : PRODUCTS[productId];
  if (!item) return;

  // Hydrate modal left and right
  const leftBox = modal.querySelector(".qv-left");
  const rightBox = modal.querySelector(".qv-right");

  if (isCombo) {
    leftBox.innerHTML = `
      <div style="background-color: var(--forest-green); width:100%; height:100%; border-radius:0; position:relative; overflow:hidden;">
        <img src="brand-banner.png" style="object-fit:cover; width:100%; height:100%; opacity:0.8;">
        <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:linear-gradient(360deg, rgba(11,43,27,0.95) 0%, rgba(11,43,27,0.2) 100%);"></div>
      </div>
    `;
    rightBox.innerHTML = `
      <span class="p-badge" style="background-color:var(--forest-green); color:var(--soft-gold);">Premium Combo</span>
      <h2 class="p-title" style="font-size:2rem; margin-bottom:0.5rem;">${item.name}</h2>
      <div class="product-card-price" style="font-size:1.5rem; text-align:left; margin-bottom:1.5rem;">₹${item.price} <span style="font-size:1rem; text-decoration:line-through; font-weight:400; color:var(--text-muted);">₹${item.value}</span></div>
      <p style="font-size:0.85rem; margin-bottom:1.5rem; line-height:1.6; color:var(--text-dark);">${item.description}</p>
      
      <div style="margin-bottom:1.5rem;">
        <h4 style="font-size:0.8rem; text-transform:uppercase; letter-spacing:1px; margin-bottom:0.5rem;">Box Includes:</h4>
        <ul style="font-size:0.8rem; padding-left:1.25rem; line-height:1.5;">
          ${item.contents.map(c => `<li>${c}</li>`).join("")}
        </ul>
      </div>

      <button class="btn btn-primary" onclick="addToCart('${item.id}', 1, true); closeQuickView();" style="width:100%;">Add Combo to Cart</button>
    `;
  } else {
    leftBox.innerHTML = `
      <div class="qv-pouch-box">
        ${buildPouchMockupHTML(item.id, item.imgFront, imgBack = item.imgBack, item.name)}
      </div>
    `;
    rightBox.innerHTML = `
      <span class="p-badge">${item.category} care</span>
      <h2 class="p-title" style="font-size:2rem; margin-bottom:0.5rem;">${item.name}</h2>
      <div class="product-card-price" style="font-size:1.5rem; text-align:left; margin-bottom:1.5rem;">₹${item.price}</div>
      <p style="font-size:0.85rem; margin-bottom:1.5rem; line-height:1.6; color:var(--text-dark);">${item.description}</p>
      
      <div style="margin-bottom:1.5rem;">
        <h4 style="font-size:0.8rem; text-transform:uppercase; letter-spacing:1px; margin-bottom:0.5rem;">Key Ingredients:</h4>
        <p style="font-size:0.8rem; line-height:1.5;">${item.ingredients.join(", ")}</p>
      </div>

      <button class="btn btn-primary" onclick="addToCart('${item.id}', 1, false); closeQuickView();" style="width:100%;">Add to Cart</button>
    `;
  }

  // Display overlay
  overlay.style.display = "flex";
};

window.closeQuickView = function() {
  const overlay = document.getElementById("qv-overlay-box");
  if (overlay) {
    overlay.style.display = "none";
  }
};

// --- INITIALIZE ALL HYDRATION WRAPPER ON LOAD ---
document.addEventListener("DOMContentLoaded", async () => {
  // Load products from backend BEFORE hydrating UI
  await loadCatalog();

  // Inject navigation and footer across all pages
  injectHeaderAndFooter();

  // Load public branding settings (company details, logos, favicon)
  await loadPublicSettings();

  // Run page-specific logic
  hydrateHomePage();
  hydrateShopPage();
  hydrateProductDetailsPage();
  hydrateCartPage();
  hydrateCheckoutPage();
  hydrateConfirmationPage();
  hydrateInvoicePage();

  // Highlight cart details drawer count on load
  updateHeaderBadges();
});

async function loadPublicSettings() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/settings`);
    const result = await response.json();
    if (result && result.status === "success") {
      const cfg = result.data;
      
      // Update company phone, email, and name dynamically in header/footer
      const brandElements = document.querySelectorAll(".brand-name, .logo h1");
      brandElements.forEach(el => {
        el.textContent = cfg.company_name;
      });
      
      // Update phone link values
      const phoneLinks = document.querySelectorAll("a[href^='tel:']");
      phoneLinks.forEach(el => {
        el.href = `tel:${cfg.company_phone}`;
        // replace inner text or keep format
        if (el.textContent.includes("+91") || el.textContent.trim().match(/^\+?\d+/)) {
          el.textContent = cfg.company_phone;
        }
      });

      // Update email link values
      const emailLinks = document.querySelectorAll("a[href^='mailto:']");
      emailLinks.forEach(el => {
        el.href = `mailto:${cfg.company_email}`;
        if (el.textContent.includes("@")) {
          el.textContent = cfg.company_email;
        }
      });

      // Update Header & Footer logos
      const logoImgs = document.querySelectorAll(".logo img, footer img[alt='Velra Herbal Logo']");
      logoImgs.forEach(img => {
        img.src = cfg.logo_url || "velra-logo.png";
      });

      // Update Favicon link
      let faviconLink = document.querySelector("link[rel='icon']");
      if (faviconLink && cfg.favicon_url) {
        faviconLink.href = cfg.favicon_url;
      }
    }
  } catch (err) {
    console.warn("Failed to load public settings dynamically:", err.message);
  }
}

