// ===== ДАННЫЕ =====
const products = [
  {
    id: 1,
    title: 'Хроники Алой Луны',
    author: 'Такэси Миядзима',
    genre: 'сёнэн',
    price: 690,
    badge: 'hit',
    img: 'img/manga-1.png'
  },
  {
    id: 2,
    title: 'Сердце Тумана',
    author: 'Юки Харуно',
    genre: 'сёдзё',
    price: 620,
    badge: null,
    img: 'img/manga-2.png'
  },
  {
    id: 3,
    title: 'Клинок Забвения',
    author: 'Рэн Кагэяма',
    genre: 'сэйнэн',
    price: 780,
    badge: 'new',
    img: 'img/manga-3.png'
  },
  {
    id: 4,
    title: 'Последний Призыватель',
    author: 'Сора Амано',
    genre: 'исэкай',
    price: 710,
    badge: null,
    img: 'img/manga-4.png'
  },
  {
    id: 5,
    title: 'Тени Нэо-Кёто',
    author: 'Кэндзи Мацуда',
    genre: 'сёнэн',
    price: 650,
    badge: null,
    img: 'img/manga-5.jpg'
  },
  {
    id: 6,
    title: 'Дневник Лунной Кошки',
    author: 'Хана Сакураи',
    genre: 'сёдзё',
    price: 590,
    badge: 'sale',
    img: 'img/manga-6.png'
  },
  {
    id: 7,
    title: 'Пепел и Сталь',
    author: 'Горо Танигути',
    genre: 'сэйнэн',
    price: 840,
    badge: 'hit',
    img: 'img/manga-7.jpg'
  },
  {
    id: 8,
    title: 'Врата Тысячи Миров',
    author: 'Аой Фудзисава',
    genre: 'исэкай',
    price: 730,
    badge: 'new',
    img: 'img/manga-8.png'
  },
  {
    id: 9,
    title: 'Небесный Курьер',
    author: 'Рику Накамура',
    genre: 'сёнэн',
    price: 660,
    badge: null,
    img: 'img/manga-9.jpg'
  }
];

// ===== КОРЗИНА =====
let cart = JSON.parse(localStorage.getItem('tankobon-cart')) || [];

function saveCart() {
  localStorage.setItem('tankobon-cart', JSON.stringify(cart));
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateCartUI();
  updateCatalogButtons();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  updateCatalogButtons();
}

function changeQty(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  updateCatalogButtons();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

// ===== РЕНДЕР КАТАЛОГА =====
function renderCatalog(items) {
  const grid = document.getElementById('catalogGrid');
  const empty = document.getElementById('catalogEmpty');
  const count = document.getElementById('catalogCount');

  if (items.length === 0) {
    grid.style.display = 'none';
    empty.style.display = 'block';
    count.textContent = '0 товаров';
    return;
  }

  grid.style.display = 'grid';
  empty.style.display = 'none';
  count.textContent = items.length + ' ' + declension(items.length, ['товар', 'товара', 'товаров']);

  grid.innerHTML = items.map(product => {
    const inCart = cart.some(item => item.id === product.id);
    const badgeHTML = product.badge
      ? `<span class="manga-card__badge badge--${product.badge}">${getBadgeText(product.badge)}</span>`
      : '';

    return `
      <div class="manga-card" data-id="${product.id}">
        <div class="manga-card__cover">
          <img src="${product.img}" alt="${product.title}">
          ${badgeHTML}
        </div>
        <div class="manga-card__info">
          <p class="manga-card__genre">${product.genre}</p>
          <h3 class="manga-card__title">${product.title}</h3>
          <p class="manga-card__author">${product.author}</p>
          <div class="manga-card__bottom">
            <span class="manga-card__price">${product.price} ₽</span>
            <button class="manga-card__btn ${inCart ? 'manga-card__btn--added' : ''}" 
                    onclick="addToCart(${product.id})">
              ${inCart ? 'В корзине' : 'В корзину'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getBadgeText(badge) {
  const map = { hit: 'Хит', new: 'Новинка', sale: 'Скидка' };
  return map[badge] || '';
}

function declension(n, forms) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

function updateCatalogButtons() {
  document.querySelectorAll('.manga-card__btn').forEach(btn => {
    const card = btn.closest('.manga-card');
    const id = parseInt(card.dataset.id);
    const inCart = cart.some(item => item.id === id);

    if (inCart) {
      btn.textContent = 'В корзине';
      btn.classList.add('manga-card__btn--added');
    } else {
      btn.textContent = 'В корзину';
      btn.classList.remove('manga-card__btn--added');
    }
  });
}

// ===== РЕНДЕР КОРЗИНЫ =====
function updateCartUI() {
  const cartItems = document.getElementById('cartItems');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartFooter = document.getElementById('cartFooter');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');
  const modalTotal = document.getElementById('modalTotal');

  cartCount.textContent = getCartCount();

  if (cart.length === 0) {
    cartItems.innerHTML = '';
    cartEmpty.style.display = 'block';
    cartFooter.style.display = 'none';
    return;
  }

  cartEmpty.style.display = 'none';
  cartFooter.style.display = 'block';

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img class="cart-item__img" src="${item.img}" alt="${item.title}">
      <div class="cart-item__info">
        <p class="cart-item__title">${item.title}</p>
        <p class="cart-item__price">${item.price} ₽</p>
        <div class="cart-item__controls">
          <button class="cart-item__qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="cart-item__qty">${item.qty}</span>
          <button class="cart-item__qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          <button class="cart-item__remove" onclick="removeFromCart(${item.id})">Удалить</button>
        </div>
      </div>
    </div>
  `).join('');

  const total = getCartTotal();
  cartTotal.textContent = total.toLocaleString('ru-RU') + ' ₽';
  modalTotal.textContent = total.toLocaleString('ru-RU') + ' ₽';
}

// ===== ФИЛЬТРЫ =====
function applyFilters() {
  const checkedGenres = [...document.querySelectorAll('.sidebar__section .checkbox input:checked')]
    .map(cb => cb.value);

  const minPrice = parseInt(document.getElementById('priceMin').value) || 0;
  const maxPrice = parseInt(document.getElementById('priceMax').value) || 99999;
  const searchQuery = document.getElementById('searchInput').value.toLowerCase().trim();
  const sortValue = document.getElementById('sortSelect').value;

  let filtered = products.filter(p => {
    const genreMatch = checkedGenres.includes(p.genre);
    const priceMatch = p.price >= minPrice && p.price <= maxPrice;
    const searchMatch = searchQuery === '' || p.title.toLowerCase().includes(searchQuery);
    return genreMatch && priceMatch && searchMatch;
  });

  // Сортировка
  switch (sortValue) {
    case 'price-asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      filtered.sort((a, b) => a.title.localeCompare(b.title));
      break;
  }

  renderCatalog(filtered);
}

// ===== СОБЫТИЯ =====
document.addEventListener('DOMContentLoaded', () => {
  renderCatalog(products);
  updateCartUI();

  // Бургер → сайдбар
  document.getElementById('burger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('active');
  });

  // Корзина — открыть/закрыть
  document.getElementById('cartToggle').addEventListener('click', () => {
    document.getElementById('cart').classList.add('active');
    document.getElementById('cartOverlay').classList.add('active');
  });

  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  function closeCart() {
    document.getElementById('cart').classList.remove('active');
    document.getElementById('cartOverlay').classList.remove('active');
  }

  // Фильтры
  document.getElementById('applyFilters').addEventListener('click', applyFilters);

  // Поиск по вводу
  document.getElementById('searchInput').addEventListener('input', applyFilters);

  // Очистить корзину
  document.getElementById('cartClear').addEventListener('click', () => {
    clearCart();
  });

  // Оформить заказ
  document.getElementById('cartCheckout').addEventListener('click', () => {
    closeCart();
    document.getElementById('modalOverlay').classList.add('active');
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
  }

  // Отправка заказа
  document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal();
    clearCart();
    showNotification('Заказ оформлен! Мы свяжемся с вами.');
    document.getElementById('orderForm').reset();
  });
});

// ===== УВЕДОМЛЕНИЕ =====
function showNotification(text) {
  const notif = document.createElement('div');
  notif.style.cssText = `
    position: fixed;
    top: 90px;
    right: 30px;
    background: #1a1a2e;
    border: 1px solid #ff2d75;
    color: #fff;
    padding: 16px 24px;
    z-index: 500;
    font-size: 0.95rem;
    box-shadow: 0 0 30px rgba(255, 45, 117, 0.2);
    animation: slideIn 0.3s ease;
  `;
  notif.textContent = text;
  document.body.appendChild(notif);

  setTimeout(() => {
    notif.style.opacity = '0';
    notif.style.transition = 'opacity 0.3s';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}