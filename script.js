/* script.js - client-side ordering simulation with slide-in cart/backdrop animation */

const DELIVERY_FEE = 50;

const MENU = [
  { id:1, name:"Classic Margherita", price:249, img:"https://cookingitalians.com/wp-content/uploads/2024/11/Margherita-Pizza.jpg" },
  { id:2, name:"Pepperoni Feast", price:299, img:"https://sirpizza-mi.com/wp-content/uploads/2017/11/Sir-Pizza-Pepperoni-Feast-1920x1200.jpg" },
  { id:3, name:"Hawaiian Delight", price:279, img:"https://thumbs.dreamstime.com/b/vibrant-hawaiian-pizza-topped-ham-pineapple-melted-cheese-perfect-gatherings-parties-casual-dining-experiences-366058178.jpg" },
  { id:4, name:"BBQ Chicken", price:299, img:"https://www.allrecipes.com/thmb/qZ7LKGV1_RYDCgYGSgfMn40nmks=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/AR-24878-bbq-chicken-pizza-beauty-4x3-39cd80585ad04941914dca4bd82eae3d.jpg" },
  { id:5, name:"Vegetarian Supreme", price:249, img:"https://www.thursdaynightpizza.com/wp-content/uploads/2022/06/veggie-pizza-side-view-out-of-oven-720x480.png" },
  { id:6, name:"Four Cheese", price:359, img:"https://kitchenatics.com/wp-content/uploads/2020/09/Cheese-pizza-1.jpg" },
  { id:7, name:"Meat Lovers", price:429, img:"https://emilybites.com/wp-content/uploads/2011/12/Meat-Lover-27s-Pizza-1c.jpg" },
  { id:8, name:"Seafood Special", price:399, img:"https://bonapeti.com/files/1200x800/seafood-italian-pizza1.webp" },
  { id:9, name:"Tuna & Onion", price:329, img:"https://skinnyspatula.com/wp-content/uploads/2019/12/Tuna-Pizza-with-Red-Onion-and-Black-Olives4.jpg" },
  { id:10, name:"Bacon Overload", price:349, img:"https://s3-ap-southeast-1.amazonaws.com/booky-dos-server/uploads/e69aca23-2e6c-40aa-9dec-0d94d980e325.png" },
  { id:11, name:"Spinach & Feta", price:299, img:"https://www.foulmouthgourmet.com/wp-content/uploads/2023/11/IMG_2877.jpg" },
  { id:12, name:"Cheesy Garlic", price:289, img:"https://spiceworldinc.com/wp-content/uploads/2024/09/pizza-feature.jpg" }
];

let cart = JSON.parse(localStorage.getItem('pfy_cart') || '[]');

const menuEl = document.getElementById('menu');
const openCartBtn = document.getElementById('open-cart');
const cartPanel = document.getElementById('cart-panel');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const deliveryFeeEl = document.getElementById('delivery-fee');
const cartCountEl = document.getElementById('cart-count');
const grandTotalEl = document.getElementById('grand-total');

const placeOrderBtn = document.getElementById('place-order');
const confirmOverlay = document.getElementById('confirm-overlay');
const confirmText = document.getElementById('confirm-text');
const confirmOk = document.getElementById('confirm-ok');

const backdrop = document.getElementById('cart-backdrop');

// Render menu
function renderMenu(){
  menuEl.innerHTML = '';
  MENU.forEach(p => {
    const card = document.createElement('div');
    card.className = 'menu-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <div class="menu-info">
        <h4>${p.name}</h4>
        <p class="muted">${p.name}</p>
        <div class="menu-footer">
          <div class="price">₱${p.price}</div>
          <button class="primary add-btn" data-id="${p.id}">Add</button>
        </div>
      </div>
    `;
    menuEl.appendChild(card);
  });
}
renderMenu();

function saveCart(){ localStorage.setItem('pfy_cart', JSON.stringify(cart)); }
function calcSubtotal(){ return cart.reduce((s,i)=> s + (i.price * i.qty), 0); }

function updateCartUI(){
  cartItemsEl.innerHTML = '';
  if(cart.length === 0){
    cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
  } else {
    cart.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div class="meta">
          <div><strong>${item.name}</strong></div>
          <div class="muted">₱${item.price} each</div>
        </div>
        <div>
          <div class="qty-controls">
            <button class="qty-minus" data-id="${item.id}">-</button>
            <span>${item.qty}</span>
            <button class="qty-plus" data-id="${item.id}">+</button>
          </div>
          <div style="margin-top:6px; text-align:right;">
            <div>₱${item.price * item.qty}</div>
            <button class="ghost remove-item" data-id="${item.id}">Remove</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });
  }

  const subtotal = calcSubtotal();
  const grand = subtotal + DELIVERY_FEE;
  subtotalEl.textContent = subtotal;
  deliveryFeeEl.textContent = DELIVERY_FEE;
  const grandEl = document.getElementById('grand-total');
  if(grandEl) grandEl.textContent = grand;
  cartCountEl.textContent = cart.reduce((s,i)=> s + i.qty, 0);
  saveCart();
}

// Add to cart
menuEl.addEventListener('click', (e) => {
  if(!e.target.matches('.add-btn')) return;
  const id = Number(e.target.dataset.id);
  const product = MENU.find(p => p.id === id);
  if(!product) return;
  const existing = cart.find(c => c.id === id);
  if(existing) existing.qty += 1;
  else cart.push({...product, qty:1});
  updateCartUI();
  openCart(); // show cart after add
});

// Cart open/close with animation + backdrop
function openCart(){
  backdrop.classList.add('show');
  backdrop.classList.remove('hidden');
  cartPanel.classList.add('open');
  cartPanel.classList.remove('closed');
  cartPanel.setAttribute('aria-hidden','false');
}
function closeCart(){
  // fade out backdrop
  backdrop.classList.remove('show');
  // when backdrop transition ends, hide it
  backdrop.addEventListener('transitionend', function _h(){ backdrop.classList.add('hidden'); backdrop.removeEventListener('transitionend', _h); }, { once:true });
  cartPanel.classList.remove('open');
  cartPanel.classList.add('closed');
  cartPanel.setAttribute('aria-hidden','true');
}

openCartBtn.addEventListener('click', ()=> {
  if(cartPanel.classList.contains('open')) closeCart(); else openCart();
});
closeCartBtn.addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);

// Qty & remove handlers (event delegation)
cartItemsEl.addEventListener('click', (e) => {
  if(e.target.matches('.qty-plus') || e.target.matches('.qty-minus') || e.target.matches('.remove-item')){
    const id = Number(e.target.dataset.id);
    const idx = cart.findIndex(c => c.id === id);
    if(idx === -1) return;
    if(e.target.matches('.qty-plus')) cart[idx].qty += 1;
    if(e.target.matches('.qty-minus')) { cart[idx].qty -= 1; if(cart[idx].qty <= 0) cart.splice(idx,1); }
    if(e.target.matches('.remove-item')) cart.splice(idx,1);
    updateCartUI();
  }
});

// checkout
placeOrderBtn.addEventListener('click', () => {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const address = document.getElementById('cust-address').value.trim();

  if(name.length < 3){ alert('Please enter a valid name.'); return; }
  if(!/^09\d{9}$/.test(phone)){ alert('Please enter a valid Philippine mobile number (09XXXXXXXXX).'); return; }
  if(address.length < 6){ alert('Please enter a delivery address.'); return; }
  if(cart.length === 0){ alert('Your cart is empty. Add items before placing an order.'); return; }

  const orderId = 'PFY' + Date.now().toString().slice(-6);
  const subtotal = calcSubtotal();
  const total = subtotal + DELIVERY_FEE;

  confirmText.innerHTML = `Thanks, <strong>${name}</strong>!<br>Your order <strong>${orderId}</strong> was received.<br>Total: ₱${total}. We will contact ${phone} to confirm delivery.`;
  confirmOverlay.classList.remove('hidden');

  cart = [];
  saveCart();
  updateCartUI();
  document.getElementById('cust-name').value = '';
  document.getElementById('cust-phone').value = '';
  document.getElementById('cust-address').value = '';
  closeCart();
});

// confirm overlay ok
confirmOk.addEventListener('click', () => {
  confirmOverlay.classList.add('hidden');
});

updateCartUI();
