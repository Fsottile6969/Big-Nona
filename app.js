/* ============================================================
   BIG NONA – app.js
   ============================================================ */

/* -------------------- Constants -------------------- */
const WA_NUMBER = '542914648646';
const ADMIN_PASSWORD = 'bignona2024';
const LS_KEYS = {
  dishes: 'bignona_dishes',
  cart: 'bignona_cart',
  contact: 'bignona_contact',
  adminActive: 'bignona_admin'
};

/* -------------------- Default Data -------------------- */
const DEFAULT_DISHES = [
  // Menu diario
  {
    id: 'd1', category: 'menu',
    name: 'Milanesa napolitana', desc: 'Con puré rústico de papa y ensalada mixta',
    price: 3500, emoji: '🥩', tag: 'Clásico', isOffer: false, available: true
  },
  {
    id: 'd2', category: 'menu',
    name: 'Pollo al horno', desc: 'Con papas doradas y pimientos asados',
    price: 3200, emoji: '🍗', tag: 'Recomendado', isOffer: true, available: true
  },
  {
    id: 'd3', category: 'menu',
    name: 'Tallarines con tuco', desc: 'Pasta casera con salsa de tomate y albahaca fresca',
    price: 2800, emoji: '🍝', tag: 'Popular', isOffer: false, available: true
  },
  {
    id: 'd4', category: 'menu',
    name: 'Ensalada César', desc: 'Con crutones, parmesano y aderezo especial',
    price: 2200, emoji: '🥗', tag: 'Liviano', isOffer: false, available: true
  },
  // Viandas
  {
    id: 'v1', category: 'vianda',
    name: 'Lasagna de carne', desc: 'Porción individual para 1 persona. Lista para calentar.',
    price: 2500, emoji: '🍱', tag: 'Para Congelar', isOffer: true, available: true
  },
  {
    id: 'v2', category: 'vianda',
    name: 'Canelones de verdura', desc: 'Con ricota y espinaca. Bandeja x4 unidades.',
    price: 2800, emoji: '🥘', tag: 'Vegetariano', isOffer: false, available: true
  },
  {
    id: 'v3', category: 'vianda',
    name: 'Estofado de lomo', desc: 'Con arroz blanco. Porciones de 400gr.',
    price: 3800, emoji: '🍲', tag: 'Para Congelar', isOffer: false, available: true
  },
  {
    id: 'v4', category: 'vianda',
    name: 'Wok de verduras', desc: 'Con fideos udon y salsa de soja. Sin TACC.',
    price: 2600, emoji: '🥡', tag: 'Sin TACC', isOffer: false, available: true
  }
];

const DEFAULT_CONTACT = {
  contactPhone: '291 464-8646',
  contactHours: 'Lun–Sáb: 10:00 a 14:00 hs\nDomingo cerrado',
  contactZone: 'Bahía Blanca y alrededores'
};

/* -------------------- State -------------------- */
let dishes = [];
let cart = [];
let contactInfo = {};
let isAdmin = false;
let editTarget = null;
let deleteTarget = null;
let dishFormMode = 'create';
let carouselIndex = 0;
let carouselVisible = 3;
let autoSlideInterval = null;

/* ================== INIT ================== */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  renderAll();
  bindEvents();
  setMenuDate();
  initScrollEffects();
  startAutoSlide();
  updateAdminUI();
});

/* -------------------- Data Persistence -------------------- */
function loadData() {
  const savedDishes = localStorage.getItem(LS_KEYS.dishes);
  dishes = savedDishes ? JSON.parse(savedDishes) : [...DEFAULT_DISHES];

  const savedCart = localStorage.getItem(LS_KEYS.cart);
  cart = savedCart ? JSON.parse(savedCart) : [];

  const savedContact = localStorage.getItem(LS_KEYS.contact);
  contactInfo = savedContact ? JSON.parse(savedContact) : { ...DEFAULT_CONTACT };

  const savedAdmin = localStorage.getItem(LS_KEYS.adminActive);
  isAdmin = savedAdmin === 'true';
}

function saveDishes() { localStorage.setItem(LS_KEYS.dishes, JSON.stringify(dishes)); }
function saveCart() { localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart)); }
function saveContact() { localStorage.setItem(LS_KEYS.contact, JSON.stringify(contactInfo)); }

/* ================== RENDER ================== */
function renderAll() {
  renderCarousel();
  renderMenu();
  renderViandas();
  renderCart();
  renderContactInfo();
}

/* ---------- Carousel (Ofertas) ---------- */
function getOffers() {
  return dishes.filter(d => d.isOffer && d.available);
}

function renderCarousel() {
  const offers = getOffers();
  const track = document.getElementById('offerTrack');
  const dotsContainer = document.getElementById('offerDots');
  track.innerHTML = '';
  dotsContainer.innerHTML = '';

  if (offers.length === 0) {
    track.innerHTML = `<div class="empty-state" style="width:100%;min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <i class="fas fa-tag" style="font-size:2.5rem;opacity:.3;margin-bottom:.75rem;"></i>
      <p>No hay ofertas activas hoy</p>
      <span style="font-size:.85rem;color:var(--text3)">Activá "Es oferta" en los platos</span>
    </div>`;
    return;
  }

  offers.forEach((offer, i) => {
    const card = document.createElement('div');
    card.className = 'offer-card animate-in';
    card.innerHTML = `
      ${!offer.available ? '<span class="unavailable-badge">No disponible</span>' : ''}
      <span class="offer-emoji">${offer.emoji || '🍽️'}</span>
      ${offer.tag ? `<span class="offer-tag-label">${offer.tag}</span>` : ''}
      <div class="offer-name">${offer.name}</div>
      <div class="offer-desc">${offer.desc || ''}</div>
      <div class="offer-price">$${formatPrice(offer.price)}</div>
      <div class="offer-actions">
        ${offer.available ? `<button class="add-to-cart" onclick="addToCart('${offer.id}')">
          <i class="fas fa-plus"></i> Agregar
        </button>` : `<button class="add-to-cart" style="opacity:.5;cursor:not-allowed" disabled>
          No disponible
        </button>`}
        ${isAdmin ? `
          <button class="edit-dish-btn" onclick="openEditDish('${offer.id}')" title="Editar"><i class="fas fa-pen"></i></button>
          <button class="delete-dish-btn" onclick="openDeleteDish('${offer.id}')" title="Eliminar"><i class="fas fa-trash"></i></button>
        ` : ''}
      </div>
    `;
    track.appendChild(card);

    const dot = document.createElement('button');
    dot.className = `carousel-dot${i === 0 ? ' active' : ''}`;
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });

  setCarouselVisible();
  updateCarouselTransform();
}

function setCarouselVisible() {
  carouselVisible = window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 3;
}

function goToSlide(index) {
  const offers = getOffers();
  if (offers.length === 0) return;
  const max = Math.max(0, offers.length - carouselVisible);
  carouselIndex = Math.max(0, Math.min(index, max));
  updateCarouselTransform();
  updateDots();
}

function updateCarouselTransform() {
  const track = document.getElementById('offerTrack');
  const cards = track.querySelectorAll('.offer-card');
  if (!cards.length) return;
  const cardWidth = cards[0].offsetWidth + 20; // gap
  track.style.transform = `translateX(-${carouselIndex * cardWidth}px)`;
}

function updateDots() {
  const dots = document.querySelectorAll('.carousel-dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === carouselIndex));
}

function prevSlide() {
  const offers = getOffers();
  if (!offers.length) return;
  carouselIndex = carouselIndex > 0 ? carouselIndex - 1 : Math.max(0, offers.length - carouselVisible);
  updateCarouselTransform();
  updateDots();
  resetAutoSlide();
}

function nextSlide() {
  const offers = getOffers();
  if (!offers.length) return;
  const max = Math.max(0, offers.length - carouselVisible);
  carouselIndex = carouselIndex < max ? carouselIndex + 1 : 0;
  updateCarouselTransform();
  updateDots();
  resetAutoSlide();
}

function startAutoSlide() {
  clearInterval(autoSlideInterval);
  autoSlideInterval = setInterval(() => {
    const offers = getOffers();
    if (offers.length > carouselVisible) nextSlide();
  }, 4000);
}

function resetAutoSlide() {
  clearInterval(autoSlideInterval);
  startAutoSlide();
}

/* ---------- Menu ---------- */
function renderMenu() {
  const grid = document.getElementById('menuGrid');
  const menuDishes = dishes.filter(d => d.category === 'menu');
  grid.innerHTML = '';

  if (menuDishes.length === 0) {
    grid.innerHTML = `<div class="empty-state"><i class="fas fa-utensils"></i><p>No hay platos en el menú hoy</p></div>`;
    return;
  }

  menuDishes.forEach(d => {
    grid.appendChild(createDishCard(d));
  });
}

/* ---------- Viandas ---------- */
function renderViandas() {
  const grid = document.getElementById('viandasGrid');
  const vDishes = dishes.filter(d => d.category === 'vianda');
  grid.innerHTML = '';

  if (vDishes.length === 0) {
    grid.innerHTML = `<div class="empty-state"><i class="fas fa-box"></i><p>No hay viandas disponibles</p></div>`;
    return;
  }

  vDishes.forEach(d => {
    grid.appendChild(createDishCard(d));
  });
}

function createDishCard(dish) {
  const card = document.createElement('div');
  card.className = 'menu-card animate-in';
  if (!dish.available) card.style.opacity = '.6';

  card.innerHTML = `
    <div class="menu-card-top">
      <span class="menu-emoji">${dish.emoji || '🍽️'}</span>
      <div class="menu-info">
        <div class="menu-name">${dish.name}</div>
        ${dish.tag ? `<span class="menu-tag">${dish.tag}</span>` : ''}
      </div>
    </div>
    <div class="menu-desc">${dish.desc || ''}</div>
    <div class="menu-footer">
      <div class="menu-price">$${formatPrice(dish.price)}</div>
      <div class="menu-actions">
        ${dish.available
          ? `<button class="add-to-cart" onclick="addToCart('${dish.id}')" style="padding:.45rem .8rem;border-radius:9px;font-size:.82rem;">
              <i class="fas fa-plus"></i> Pedir
            </button>`
          : `<span style="font-size:.75rem;color:var(--red)">No disponible</span>`
        }
        ${isAdmin ? `
          <button class="edit-dish-btn" onclick="openEditDish('${dish.id}')" title="Editar"><i class="fas fa-pen"></i></button>
          <button class="delete-dish-btn" onclick="openDeleteDish('${dish.id}')" title="Eliminar"><i class="fas fa-trash"></i></button>
        ` : ''}
      </div>
    </div>
  `;
  return card;
}

/* ---------- Contact ---------- */
function renderContactInfo() {
  Object.keys(contactInfo).forEach(key => {
    const el = document.getElementById(key);
    if (el) el.innerHTML = contactInfo[key].replace(/\n/g, '<br/>');
  });
}

/* ================== CART ================== */
function addToCart(dishId) {
  const dish = dishes.find(d => d.id === dishId);
  if (!dish || !dish.available) return;

  const existing = cart.find(c => c.id === dishId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: dishId, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
  cartBounce();
}

function removeFromCart(dishId) {
  cart = cart.filter(c => c.id !== dishId);
  saveCart();
  renderCart();
}

function changeQty(dishId, delta) {
  const item = cart.find(c => c.id === dishId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(dishId);
    return;
  }
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function cartBounce() {
  const btn = document.getElementById('cartBtn');
  btn.style.animation = 'none';
  requestAnimationFrame(() => {
    btn.style.animation = '';
    btn.style.transform = 'scale(1.2)';
    setTimeout(() => btn.style.transform = '', 200);
  });
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const dish = dishes.find(d => d.id === item.id);
    return sum + (dish ? dish.price * item.qty : 0);
  }, 0);
}

function renderCart() {
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const footerEl = document.getElementById('cartFooter');
  const countEl = document.getElementById('cartCount');
  const totalEl = document.getElementById('cartTotal');
  const subtotalEl = document.getElementById('cartSubtotal');

  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  countEl.textContent = totalItems;
  countEl.style.display = totalItems > 0 ? 'flex' : 'none';

  if (cart.length === 0) {
    emptyEl.style.display = 'flex';
    footerEl.style.display = 'none';
    itemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());
    return;
  }

  emptyEl.style.display = 'none';
  footerEl.style.display = 'flex';

  // Remove old items
  itemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

  cart.forEach(item => {
    const dish = dishes.find(d => d.id === item.id);
    if (!dish) return;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <span class="cart-item-emoji">${dish.emoji || '🍽️'}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${dish.name}</div>
        <div class="cart-item-price">$${formatPrice(dish.price)} c/u</div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty('${dish.id}', -1)">–</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${dish.id}', 1)">+</button>
          <span style="font-size:.82rem;font-weight:700;color:var(--accent);margin-left:.25rem">
            $${formatPrice(dish.price * item.qty)}
          </span>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${dish.id}')" title="Quitar">
        <i class="fas fa-times"></i>
      </button>
    `;
    itemsEl.appendChild(el);
  });

  const total = getCartTotal();
  subtotalEl.textContent = `$${formatPrice(total)}`;
  totalEl.textContent = `$${formatPrice(total)}`;
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

/* ---------- WhatsApp Send ---------- */
function sendWhatsApp() {
  if (cart.length === 0) return;

  let msg = '¡Hola Big Nona! 👋 Quiero hacer el siguiente pedido:\n\n';
  cart.forEach(item => {
    const dish = dishes.find(d => d.id === item.id);
    if (!dish) return;
    msg += `${dish.emoji || '•'} *${dish.name}* x${item.qty} — $${formatPrice(dish.price * item.qty)}\n`;
  });

  const note = document.getElementById('cartNoteInput').value.trim();
  if (note) msg += `\n📝 *Nota:* ${note}\n`;

  msg += `\n💰 *Total: $${formatPrice(getCartTotal())}*`;
  msg += '\n\nQuedo esperando confirmación. ¡Gracias! 😊';

  const encoded = encodeURIComponent(msg);
  window.open(`https://wa.me/${WA_NUMBER}?text=${encoded}`, '_blank');
}

/* ================== ADMIN ================== */
function openAdmin() {
  const overlay = document.getElementById('adminOverlay');
  overlay.style.display = 'flex';
  if (isAdmin) {
    document.getElementById('adminLoginForm').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
  } else {
    document.getElementById('adminLoginForm').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
    document.getElementById('adminPasswordInput').value = '';
    document.getElementById('adminError').classList.add('hidden');
  }
}

function adminLogin() {
  const pw = document.getElementById('adminPasswordInput').value;
  if (pw === ADMIN_PASSWORD) {
    isAdmin = true;
    localStorage.setItem(LS_KEYS.adminActive, 'true');
    document.getElementById('adminLoginForm').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
    updateAdminUI();
    renderAll();
  } else {
    document.getElementById('adminError').classList.remove('hidden');
    document.getElementById('adminPasswordInput').style.border = '1px solid var(--red)';
    setTimeout(() => {
      document.getElementById('adminPasswordInput').style.border = '';
    }, 1500);
  }
}

function confirmLogout() {
  isAdmin = false;
  localStorage.removeItem(LS_KEYS.adminActive);
  document.getElementById('adminOverlay').style.display = 'none';
  updateAdminUI();
  renderAll();
}

function updateAdminUI() {
  // Show/hide admin-only elements
  document.querySelectorAll('.admin-only').forEach(el => {
    el.classList.toggle('hidden', !isAdmin);
  });
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ================== DISH CRUD ================== */
function openCreateDish(category) {
  dishFormMode = 'create';
  document.getElementById('dishModalTitle').innerHTML = `<i class="fas fa-plus"></i> Nuevo Plato`;
  document.getElementById('dishForm').reset();
  document.getElementById('dishId').value = '';
  document.getElementById('dishCategory').value = category;
  document.getElementById('dishEmoji').value = category === 'menu' ? '🍽️' : '🍱';
  document.getElementById('dishAvailable').checked = true;
  document.getElementById('dishIsOffer').checked = false;
  document.getElementById('dishOverlay').style.display = 'flex';
}

function openEditDish(id) {
  const dish = dishes.find(d => d.id === id);
  if (!dish) return;
  dishFormMode = 'edit';
  document.getElementById('dishModalTitle').innerHTML = `<i class="fas fa-pen"></i> Editar Plato`;
  document.getElementById('dishId').value = dish.id;
  document.getElementById('dishCategory').value = dish.category;
  document.getElementById('dishName').value = dish.name;
  document.getElementById('dishDesc').value = dish.desc || '';
  document.getElementById('dishPrice').value = dish.price;
  document.getElementById('dishEmoji').value = dish.emoji || '';
  document.getElementById('dishTag').value = dish.tag || '';
  document.getElementById('dishIsOffer').checked = dish.isOffer;
  document.getElementById('dishAvailable').checked = dish.available;
  document.getElementById('dishOverlay').style.display = 'flex';
}

function openDeleteDish(id) {
  deleteTarget = id;
  document.getElementById('deleteOverlay').style.display = 'flex';
}

function saveDish(e) {
  e.preventDefault();
  const id = document.getElementById('dishId').value || generateId();
  const category = document.getElementById('dishCategory').value;
  const name = document.getElementById('dishName').value.trim();
  const desc = document.getElementById('dishDesc').value.trim();
  const price = parseInt(document.getElementById('dishPrice').value);
  const emoji = document.getElementById('dishEmoji').value.trim() || '🍽️';
  const tag = document.getElementById('dishTag').value.trim();
  const isOffer = document.getElementById('dishIsOffer').checked;
  const available = document.getElementById('dishAvailable').checked;

  if (!name || !price) return;

  const dishData = { id, category, name, desc, price, emoji, tag, isOffer, available };

  if (dishFormMode === 'create') {
    dishes.push(dishData);
  } else {
    const idx = dishes.findIndex(d => d.id === id);
    if (idx !== -1) dishes[idx] = dishData;
  }

  saveDishes();
  closeDishModal();
  renderAll();
}

function deleteDish() {
  if (!deleteTarget) return;
  dishes = dishes.filter(d => d.id !== deleteTarget);
  // Also remove from cart
  cart = cart.filter(c => c.id !== deleteTarget);
  saveDishes();
  saveCart();
  deleteTarget = null;
  document.getElementById('deleteOverlay').style.display = 'none';
  renderAll();
}

function closeDishModal() {
  document.getElementById('dishOverlay').style.display = 'none';
}

/* ================== INLINE EDIT (Contact) ================== */
function openInlineEdit(field) {
  editTarget = field;
  const current = contactInfo[field] || '';
  const labels = {
    contactPhone: 'Número de WhatsApp',
    contactHours: 'Horarios de atención',
    contactZone: 'Zona de entrega'
  };
  document.getElementById('editFieldLabel').textContent = labels[field] || field;
  document.getElementById('editFieldInput').value = current;
  document.getElementById('editOverlay').style.display = 'flex';
}

function saveInlineEdit() {
  if (!editTarget) return;
  const val = document.getElementById('editFieldInput').value.trim();
  contactInfo[editTarget] = val;
  saveContact();
  renderContactInfo();
  closeEditModal();
}

function closeEditModal() {
  document.getElementById('editOverlay').style.display = 'none';
  editTarget = null;
}

/* ================== UTILITIES ================== */
function formatPrice(n) {
  return n.toLocaleString('es-AR');
}

function generateId() {
  return 'dish_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function setMenuDate() {
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const now = new Date();
  const el = document.getElementById('menuDate');
  if (el) el.textContent = `${days[now.getDay()]} ${now.getDate()} de ${months[now.getMonth()]}`;
}

/* ================== SCROLL EFFECTS ================== */
function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    // Highlight active nav link
    const sections = ['home', 'ofertas', 'menu-diario', 'viandas', 'contacto'];
    let current = 'home';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${current}`);
    });
  });

  // Intersection Observer for animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animationPlayState = 'running';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-in').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

  // Resize handler for carousel
  window.addEventListener('resize', () => {
    setCarouselVisible();
    carouselIndex = 0;
    updateCarouselTransform();
    updateDots();
  });
}

/* ================== BIND EVENTS ================== */
function bindEvents() {
  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  // Close nav on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Cart open/close
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  // Cart actions
  document.getElementById('sendOrderBtn').addEventListener('click', sendWhatsApp);
  document.getElementById('clearCartBtn').addEventListener('click', clearCart);

  // Carousel
  document.getElementById('prevOffer').addEventListener('click', prevSlide);
  document.getElementById('nextOffer').addEventListener('click', nextSlide);

  // Admin toggle
  document.getElementById('adminToggle').addEventListener('click', (e) => {
    e.preventDefault();
    openAdmin();
  });
  document.getElementById('adminClose').addEventListener('click', () => {
    document.getElementById('adminOverlay').style.display = 'none';
  });
  document.getElementById('adminOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('adminOverlay'))
      document.getElementById('adminOverlay').style.display = 'none';
  });
  document.getElementById('adminLoginBtn').addEventListener('click', adminLogin);
  document.getElementById('adminPasswordInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') adminLogin();
  });

  // Add buttons
  document.getElementById('addOfferBtn').addEventListener('click', () => {
    // Open create dish and mark as offer
    openCreateDish('menu');
    setTimeout(() => { document.getElementById('dishIsOffer').checked = true; }, 100);
  });
  document.getElementById('addMenuItemBtn').addEventListener('click', () => openCreateDish('menu'));
  document.getElementById('addViandasBtn').addEventListener('click', () => openCreateDish('vianda'));

  // Dish form
  document.getElementById('dishForm').addEventListener('submit', saveDish);
  document.getElementById('dishClose').addEventListener('click', closeDishModal);
  document.getElementById('dishCancel').addEventListener('click', closeDishModal);
  document.getElementById('dishOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('dishOverlay')) closeDishModal();
  });

  // Delete
  document.getElementById('deleteConfirmBtn').addEventListener('click', deleteDish);
  document.getElementById('deleteCancelBtn').addEventListener('click', () => {
    document.getElementById('deleteOverlay').style.display = 'none';
    deleteTarget = null;
  });
  document.getElementById('deleteClose').addEventListener('click', () => {
    document.getElementById('deleteOverlay').style.display = 'none';
    deleteTarget = null;
  });

  // Inline edit
  document.getElementById('editSave').addEventListener('click', saveInlineEdit);
  document.getElementById('editCancel').addEventListener('click', closeEditModal);
  document.getElementById('editClose').addEventListener('click', closeEditModal);

  // Edit contact buttons
  document.querySelectorAll('.edit-btn[data-field]').forEach(btn => {
    btn.addEventListener('click', () => openInlineEdit(btn.dataset.field));
  });

  // Touch swipe on carousel
  let touchStartX = 0;
  const trackContainer = document.querySelector('.carousel-track-container');
  if (trackContainer) {
    trackContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    trackContainer.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? nextSlide() : prevSlide();
      }
    }, { passive: true });
  }
}
