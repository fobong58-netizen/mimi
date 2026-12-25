// To use real photos, add img: "images/rice.jpg" to a food item.
const foods = [
  { id: 1, name: "Rice Spicy Food", price: 30, emoji: "🍛", tag: "Rice", time: 15 },
  { id: 2, name: "Chicken Rice Bowl", price: 26, emoji: "🍗", tag: "Rice", time: 20 },
  { id: 3, name: "Garden Soup", price: 24, emoji: "🍲", tag: "Soup", time: 10 },
  { id: 4, name: "Veggie Burger", price: 22, emoji: "🍔", tag: "Veggie", time: 12 }
];
const DELIVERY = 2;

// Storage can be blocked, so every access is guarded.
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// Keep only valid quantities for foods that exist.
const saved = load("freshfood-cart", {});
let cart = {};
foods.forEach(f => {
  const q = saved[f.id];
  if (Number.isInteger(q) && q > 0) cart[f.id] = q;
});
let favs = load("favs", [1]);
let user = load("user", { name: "Graham Chioma", address: "Port Harcourt, Choba" });
let filter = "Just for you";
let query = "";

const app = document.getElementById("app");
const money = n => "$" + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const photo = (f, cls = "") =>
  `<div class="photo ${cls}">${f.img ? `<img src="${f.img}" alt="${f.name}">` : f.emoji}</div>`;
const initials = () => esc(user.name.split(" ").map(w => w[0] || "").join("").slice(0, 2));

const header = (small, title, right = "") =>
  `<header><div><small>${small}</small><h1>${title}</h1></div>${right}</header>`;

function cards() {
  const list = foods.filter(f =>
    (filter === "Just for you" || f.tag === filter) &&
    f.name.toLowerCase().includes(query.toLowerCase()));
  if (!list.length) return `<p class="muted">No food found. Try another search.</p>`;
  return list.map(f => `
    <article class="card">
      <a href="#details/${f.id}">${photo(f)}<h3>${f.name}</h3></a>
      <button class="heart" data-fav="${f.id}" aria-label="Favourite">${favs.includes(f.id) ? "♥" : "♡"}</button>
      <p class="muted">⏱ ${f.time} mins</p>
      <div class="row"><b>${money(f.price)}</b><button class="plus" data-add="${f.id}" aria-label="Add to cart">+</button></div>
    </article>`).join("");
}

const browse = () => `
  <input class="search" type="search" placeholder="Search" aria-label="Search food" value="${esc(query)}">
  <h2>Categories</h2>
  <div class="chips">${["Just for you", "Rice", "Soup", "Veggie"].map(c =>
    `<button data-filter="${c}" class="${c === filter ? "on" : ""}">${c}</button>`).join("")}</div>
  <div class="grid">${cards()}</div>`;

const pages = {
  home: () => `
    <header>
      <div class="user"><div class="circle avatar">${initials()}</div>
        <div><b>${esc(user.name)}</b><br><small>Good morning</small></div></div>
      <div class="circle">🔔</div>
    </header>
    <section class="banner">
      <div><small>Fresh food, fast delivery</small><strong>Fresh Food Everyday<br>To 50% Off</strong>
        <a class="pill" href="#menu">Order Now</a></div>
      <div class="art">🥗</div>
    </section><br>
    ${browse()}`,

  menu: () => header("Fresh food everyday", "Menu") + browse(),

  details: id => {
    const f = foods.find(x => x.id === Number(id)) || foods[0];
    return `<div class="narrow">
      <header><a class="circle" href="#menu" aria-label="Back">‹</a><b>Details</b>
        <button class="circle" data-fav="${f.id}" aria-label="Favourite">${favs.includes(f.id) ? "♥" : "♡"}</button></header>
      ${photo(f, "hero")}
      <div class="row"><h1>${f.name}</h1><b>${money(f.price)}</b></div>
      <div class="row muted"><span>📍 ${esc(user.address)}</span><span>★ 4.5</span></div>
      <div class="stats"><div><b>200</b><br>kcal</div><div><b>3.0</b><br>Protein</div><div><b>13.0</b><br>Fat</div><div><b>23.8</b><br>Carb</div></div>
      <h2>Description</h2>
      <p class="muted">${f.name}, made fresh when you order with quality ingredients and delivered warm to your door.</p>
      <button class="btn" data-buy="${f.id}">Buy Now</button>
    </div>`;
  },

  cart: () => {
    const items = foods.filter(f => cart[f.id]);
    const count = items.reduce((n, f) => n + cart[f.id], 0);
    const top = header("Your order", "Cart", `<div class="circle count">${count}</div>`);
    if (!items.length) return `<div class="narrow">${top}<div class="empty"><div>🛒</div>
      <h2>Your cart is empty</h2><p class="muted">Add something tasty from the menu.</p>
      <a class="btn" href="#menu">Choose Menu</a></div></div>`;
    const sub = items.reduce((n, f) => n + f.price * cart[f.id], 0);
    return `<div class="narrow">${top}
      ${items.map(f => `<div class="item">${photo(f)}
        <div class="info"><b>${f.name}</b><br><small class="muted">${money(f.price)}</small>
          <div class="qty"><button data-dec="${f.id}" aria-label="Less">−</button>${cart[f.id]}<button data-add="${f.id}" aria-label="More">+</button></div></div>
        <button data-remove="${f.id}" aria-label="Remove">🗑️</button></div>`).join("")}
      <div class="summary">
        <div class="row"><span>Subtotal</span><span>${money(sub)}</span></div>
        <div class="row"><span>Delivery</span><span>${money(DELIVERY)}</span></div>
        <div class="row total"><span>Total</span><span>${money(sub + DELIVERY)}</span></div>
      </div>
      <button class="btn" data-order>Order Now</button></div>`;
  },

  profile: () => `<div class="narrow">
    ${header("Your account", "Profile", `<div class="circle">👤</div>`)}
    <div style="text-align:center"><div class="circle avatar" style="width:96px;height:96px;margin:auto;font-size:1.8rem">${initials()}</div>
      <h2>${esc(user.name)}</h2><p class="muted">${esc(user.address)}</p></div>
    <form id="profile">
      <label for="name">Full name</label><input class="search" id="name" required value="${esc(user.name)}">
      <label for="address">Delivery address</label><input class="search" id="address" required value="${esc(user.address)}">
      <button class="btn">Save Changes</button>
    </form></div>`
};

function render() {
  const [name, id] = location.hash.slice(1).split("/");
  if (name === "tracking") return location.replace("tracking.html"); // live map page
  const page = pages[name] ? name : "home";
  app.innerHTML = pages[page](id);
  document.querySelectorAll("#nav a").forEach(a =>
    a.classList.toggle("on", a.hash === "#" + page));
  document.getElementById("badge").textContent =
    Object.values(cart).reduce((a, b) => a + b, 0) || "";
}

app.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.add) cart[d.add] = (cart[d.add] || 0) + 1;
  else if (d.dec) { if (--cart[d.dec] < 1) delete cart[d.dec]; }
  else if (d.remove) delete cart[d.remove];
  else if (d.fav) {
    const id = Number(d.fav);
    favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  }
  else if (d.filter) filter = d.filter;
  else if (d.buy) { cart[d.buy] = (cart[d.buy] || 0) + 1; location.hash = "cart"; }
  else if ("order" in d) { cart = {}; location.hash = "tracking"; }
  else return;
  save("freshfood-cart", cart);
  save("favs", favs);
  render();
});

app.addEventListener("input", e => {
  if (e.target.type !== "search") return;
  query = e.target.value;
  app.querySelector(".grid").innerHTML = cards(); // keeps the cursor in the box
});

app.addEventListener("submit", e => {
  e.preventDefault();
  user = { name: e.target.querySelector("#name").value, address: e.target.querySelector("#address").value };
  save("user", user);
  render();
  app.querySelector(".btn").textContent = "Changes saved";
});

addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
render();