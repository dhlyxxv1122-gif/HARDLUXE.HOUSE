const products = {
  'black-hardluxe-signature-tee': { number: '07', title: 'Black HardLuxe Signature Tee', price: 140000, description: 'Kaos hitam HardLuxe dengan grafis putih dan detail garis pada bahu.', images: ['assets/black-hardluxe-signature-tee.png'] },
  'black-diamon-zip-hoodie': { number: '06', title: 'Black Diamon Zip Hoodie', price: 300000, description: 'Zip hoodie hitam HardLuxe dengan detail diamond pada hood dan grafis HL di bagian depan.', images: ['assets/black-diamon-zip-hoodie.png'] },
  hoodie: { number: '01', title: 'Starlight Hoodie', price: 299000, description: 'Hoodie hitam dengan logo HardLuxe dan detail bintang.', images: ['assets/drop-01.jpg', 'assets/drop-04.jpg'] },
  'gold-tee': { number: '02', title: 'Gold Signature Tee', price: 120000, description: 'Kaos hitam HardLuxe dengan grafis signature warna emas.', images: ['assets/drop-02.jpg', 'assets/drop-03.jpg'] },
  'calligraphy-tee': { number: '03', title: 'Calligraphy Tee', price: 120000, description: 'Kaos hitam HardLuxe dengan grafis calligraphy.', images: ['assets/drop-03.jpg', 'assets/drop-02.jpg'] },
  'signature-set': { number: '04', title: 'Signature Set', price: 450000, description: 'Set hoodie dan celana panjang hitam HardLuxe.', images: ['assets/drop-04.jpg', 'assets/drop-05.jpg'] },
  'signature-pants': { number: '05', title: 'Signature Pants', price: 150000, description: 'Celana panjang hitam HardLuxe dengan desain logo.', images: ['assets/drop-05.jpg', 'assets/drop-04.jpg'] }
};

function formatPrice(price) {
  return `Rp ${price.toLocaleString('id-ID')}`;
}

let activeProduct = 'hoodie';
let activeColour = 'Black';
let activeSize = 'M';
let activeImage = 0;
let quantity = 1;
let paymentMethod = 'DANA';

function renderProduct() {
  const product = products[activeProduct];
  document.querySelector('#product-number').textContent = product.number;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-description').textContent = product.description;
  document.querySelector('.detail-price').textContent = formatPrice(product.price);
  activeImage = Math.min(activeImage, product.images.length - 1);
  const mainImage = document.querySelector('#detail-main-image');
  mainImage.src = product.images[activeImage];
  mainImage.alt = `${product.title} — foto ${activeImage + 1}`;
  document.querySelector('#detail-thumbnails').innerHTML = product.images.map((image, index) => `<button class="detail-thumbnail ${index === activeImage ? 'active' : ''}" type="button" data-image="${index}" aria-label="Lihat foto ${index + 1}"><img src="${image}" alt=""></button>`).join('');
  document.querySelector('#colour-name').textContent = activeColour.toUpperCase();
  document.querySelector('#quantity-value').textContent = quantity;
  const favorites = JSON.parse(localStorage.getItem('hardluxe-favorites') || '[]');
  const favoriteButton = document.querySelector('#detail-favorite');
  const isFavorite = favorites.includes(activeProduct);
  favoriteButton.setAttribute('aria-pressed', String(isFavorite));
  favoriteButton.setAttribute('aria-label', isFavorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit');
  const msg = `Halo HardLuxe, saya ingin order ${product.title}, jumlah ${quantity}, size ${activeSize}, warna ${activeColour}. Harga ${formatPrice(product.price)}.`;
  document.querySelector('#order-link').href = `https://wa.me/6283137151635?text=${encodeURIComponent(msg)}`;
}

document.querySelectorAll('.product-card[data-product]').forEach(card => card.addEventListener('click', () => {
  activeProduct = card.dataset.product;
  activeImage = 0;
  quantity = 1;
  renderProduct();
}));

document.querySelector('#detail-thumbnails').addEventListener('click', event => {
  const button = event.target.closest('[data-image]');
  if (!button) return;
  activeImage = Number(button.dataset.image);
  renderProduct();
});

document.querySelector('.quantity-control').addEventListener('click', event => {
  const button = event.target.closest('[data-quantity]');
  if (!button) return;
  quantity = Math.max(1, quantity + (button.dataset.quantity === 'plus' ? 1 : -1));
  renderProduct();
});

document.querySelector('#cart-button').addEventListener('click', () => {
  const cart = readCart();
  const lineId = `${activeProduct}|${activeSize}|${activeColour}`;
  const current = cart[lineId] || { product: activeProduct, quantity: 0, size: activeSize, colour: activeColour };
  cart[lineId] = { ...current, quantity: current.quantity + quantity };
  saveCart(cart);
  document.querySelector('#cart-notice').textContent = `${quantity} ${quantity === 1 ? 'produk ditambahkan' : 'produk ditambahkan'} ke keranjang.`;
  openCart();
});

function readCart() {
  const stored = JSON.parse(localStorage.getItem('hardluxe-cart') || '{}');
  return Object.fromEntries(Object.entries(stored).map(([key, item]) => {
    const id = typeof item === 'number' ? key : item.product || key.split('|')[0];
    return [key.includes('|') ? key : `${id}|${item.size || 'M'}|${item.colour || 'Black'}`, typeof item === 'number'
      ? { product: id, quantity: item, size: 'M', colour: 'Black' }
      : { product: id, quantity: Number(item.quantity) || 0, size: item.size || 'M', colour: item.colour || 'Black' }
    ];
  }).filter(([, item]) => products[item.product] && item.quantity > 0));
}

function saveCart(cart) {
  localStorage.setItem('hardluxe-cart', JSON.stringify(cart));
  renderCart();
}

function updateBagCount() {
  const cart = readCart();
  document.querySelector('#bag-count').textContent = Object.values(cart).reduce((total, item) => total + item.quantity, 0);
}

function renderCart() {
  const cart = readCart();
  const entries = Object.entries(cart);
  const totalQuantity = entries.reduce((sum, [, item]) => sum + item.quantity, 0);
  const total = entries.reduce((sum, [, item]) => sum + products[item.product].price * item.quantity, 0);
  document.querySelector('#bag-count').textContent = totalQuantity;
  document.querySelector('#cart-empty').hidden = entries.length > 0;
  document.querySelector('#cart-drawer').classList.toggle('is-empty', entries.length === 0);
  document.querySelector('#cart-items').innerHTML = entries.map(([lineId, item]) => {
    const product = products[item.product];
    return `<article class="cart-item"><img src="${product.images[0]}" alt=""><div class="cart-item-info"><h3>${product.title}</h3><p>Ukuran ${item.size} · ${item.colour}</p><strong>${formatPrice(product.price)}</strong></div><div class="cart-item-actions"><div class="cart-item-qty"><button type="button" data-cart-change="-1" data-cart-id="${lineId}" aria-label="Kurangi ${product.title}">−</button><span>${item.quantity}</span><button type="button" data-cart-change="1" data-cart-id="${lineId}" aria-label="Tambah ${product.title}">+</button></div><button class="cart-item-remove" type="button" data-cart-remove="${lineId}">Hapus</button></div></article>`;
  }).join('');
  document.querySelector('#cart-total').textContent = formatPrice(total);
  const lines = entries.map(([, item]) => `${products[item.product].title} × ${item.quantity} — size ${item.size}, warna ${item.colour}`);
  const message = `Halo HardLuxe, saya ingin checkout:\n${lines.join('\n')}\nTotal: ${formatPrice(total)}\nMetode pembayaran: ${paymentMethod}.`;
  document.querySelector('#checkout-button').href = `https://wa.me/6283137151635?text=${encodeURIComponent(message)}`;
  document.querySelector('#checkout-button').hidden = entries.length === 0;
}

function openCart() {
  document.querySelector('#cart-overlay').hidden = false;
  const drawer = document.querySelector('#cart-drawer');
  drawer.hidden = false;
  drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');
  document.querySelector('#cart-close').focus();
}

function closeCart() {
  const drawer = document.querySelector('#cart-drawer');
  drawer.hidden = true;
  drawer.setAttribute('aria-hidden', 'true');
  document.querySelector('#cart-overlay').hidden = true;
  document.body.classList.remove('cart-open');
  document.querySelector('#cart-open').focus();
}

document.querySelector('#cart-open').addEventListener('click', () => { renderCart(); openCart(); });
document.querySelectorAll('input[name="payment-method"]').forEach(input => input.addEventListener('change', () => {
  paymentMethod = input.value;
  renderCart();
}));
document.querySelector('#cart-close').addEventListener('click', closeCart);
document.querySelector('#cart-overlay').addEventListener('click', closeCart);
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !document.querySelector('#cart-drawer').hidden) closeCart(); });
document.querySelector('#cart-items').addEventListener('click', event => {
  const remove = event.target.closest('[data-cart-remove]');
  const change = event.target.closest('[data-cart-change]');
  if (!remove && !change) return;
  const cart = readCart();
  const id = remove ? remove.dataset.cartRemove : change.dataset.cartId;
  if (remove) delete cart[id];
  else {
    cart[id].quantity += Number(change.dataset.cartChange);
    if (cart[id].quantity < 1) delete cart[id];
  }
  saveCart(cart);
});

document.querySelector('#product-search').addEventListener('input', event => {
  const query = event.target.value.trim().toLocaleLowerCase('id');
  let visibleCount = 0;
  document.querySelectorAll('.product-card').forEach(card => {
    const matches = card.querySelector('h3').textContent.toLocaleLowerCase('id').includes(query);
    card.hidden = !matches;
    if (matches) visibleCount++;
  });
  document.querySelector('#search-empty').hidden = visibleCount > 0;
});

document.querySelectorAll('.swatch').forEach(swatch => swatch.addEventListener('click', () => {
  document.querySelectorAll('.swatch').forEach(item => item.classList.remove('selected'));
  swatch.classList.add('selected');
  activeColour = swatch.dataset.colour;
  activeColour = activeColour[0].toUpperCase() + activeColour.slice(1);
  renderProduct();
}));

document.querySelector('#detail-favorite').addEventListener('click', () => {
  const favorites = JSON.parse(localStorage.getItem('hardluxe-favorites') || '[]');
  const updated = favorites.includes(activeProduct)
    ? favorites.filter(id => id !== activeProduct)
    : [...favorites, activeProduct];
  localStorage.setItem('hardluxe-favorites', JSON.stringify(updated));
  renderProduct();
});

document.querySelector('.sizes').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  document.querySelectorAll('.sizes button').forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  activeSize = button.textContent.trim();
  renderProduct();
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const heroSlides = [...document.querySelectorAll('.hero-slide')];
const slideDots = [...document.querySelectorAll('.slide-dot')];
let activeSlide = 0;
let slideTimer;

function showSlide(index) {
  activeSlide = index;
  heroSlides.forEach((slide, i) => slide.classList.toggle('active', i === activeSlide));
  slideDots.forEach((dot, i) => {
    dot.classList.toggle('active', i === activeSlide);
    dot.setAttribute('aria-pressed', String(i === activeSlide));
  });
}

function startSlideshow() {
  clearInterval(slideTimer);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    slideTimer = setInterval(() => showSlide((activeSlide + 1) % heroSlides.length), 2500);
  }
}

slideDots.forEach((dot, index) => dot.addEventListener('click', () => {
  showSlide(index);
  startSlideshow();
}));
document.querySelector('.hero-slideshow').addEventListener('mouseenter', () => clearInterval(slideTimer));
document.querySelector('.hero-slideshow').addEventListener('mouseleave', startSlideshow);

renderProduct();
startSlideshow();
renderCart();

const headerMark = document.querySelector('.brand-mark');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function scrollProgress() {
  const progress = Math.min(1, Math.max(0, window.scrollY / 240));
  return progress * progress * (3 - 2 * progress);
}

let logoPosition = scrollProgress();
let logoFrame = 0;
let lastFrameTime = 0;

function drawHeaderMark() {
  const offset = (64 - window.innerWidth / 2) * (1 - logoPosition);
  headerMark.style.left = '50%';
  headerMark.style.transform = `translate(calc(-50% + ${offset}px), -50%)`;
}

function animateHeaderMark(time) {
  const elapsed = lastFrameTime ? Math.min(50, time - lastFrameTime) : 16;
  lastFrameTime = time;
  const target = scrollProgress();
  logoPosition += (target - logoPosition) * (1 - Math.exp(-elapsed / 85));
  if (Math.abs(target - logoPosition) < 0.001) {
    logoPosition = target;
    logoFrame = 0;
    lastFrameTime = 0;
  } else {
    logoFrame = window.requestAnimationFrame(animateHeaderMark);
  }
  drawHeaderMark();
}

function updateHeaderMark() {
  if (reducedMotion.matches) {
    if (logoFrame) window.cancelAnimationFrame(logoFrame);
    logoFrame = 0;
    lastFrameTime = 0;
    logoPosition = window.scrollY > 0 ? 1 : 0;
    drawHeaderMark();
  } else if (!logoFrame) {
    logoFrame = window.requestAnimationFrame(animateHeaderMark);
  }
}

window.addEventListener('scroll', updateHeaderMark, { passive: true });
window.addEventListener('resize', drawHeaderMark);
reducedMotion.addEventListener('change', updateHeaderMark);
drawHeaderMark();
updateHeaderMark();
