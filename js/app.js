// ===== app.js : toute la logique JavaScript du site =====
// Le panier est gardé dans le navigateur (localStorage) sous la forme : [{ id: 2, qty: 1 }, ...]
// Les produits, eux, viennent de la base de données MySQL via api/products.php (avec fetch).

const CART_KEY = "phonestore_cart";
let PRODUCTS = [];   // rempli après le fetch

// ---------- Récupérer les produits depuis le serveur PHP ----------
async function loadProducts() {
  const response = await fetch("api/products.php");
  if (!response.ok) throw new Error("Erreur serveur");
  const data = await response.json();
  // MySQL renvoie les prix en texte ("4500.00") : on les convertit en nombres
  PRODUCTS = data.map(p => ({ ...p, id: Number(p.id), prix: Number(p.prix) }));
}

// ---------- Fonctions du panier ----------
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateBadge();
}
function addToCart(id) {
  const cart = getCart();
  const ligne = cart.find(l => l.id === id);
  if (ligne) ligne.qty += 1;            // déjà dans le panier : quantité + 1
  else cart.push({ id: id, qty: 1 });   // sinon : nouvelle ligne
  saveCart(cart);
}
function removeFromCart(id) {
  saveCart(getCart().filter(l => l.id !== id));
}

// ---------- Fonctions utiles ----------
function findProduct(id) { return PRODUCTS.find(p => p.id === Number(id)); }
function money(n) {
  return n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " MAD";
}
function fullName(p) { return p.marque + " " + p.modele; }

function renderNavbar() {
  document.getElementById("navbar").innerHTML = `
    <a class="brand" href="index.html">PhoneStore</a>
    <a href="index.html">Catalogue</a>
    <a href="achats.html">Achats <span id="cart-count" class="badge">0</span></a>`;
  updateBadge();
}
function updateBadge() {
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = getCart().length;
}

// ---------- Page Catalogue (index.html) ----------
function renderCatalogue() {
  const grid = document.getElementById("catalogue");
  grid.innerHTML = PRODUCTS.map(p => `
    <div class="card" data-id="${p.id}">
      <img src="${p.image}" alt="${fullName(p)}">
      <h3>${fullName(p)}</h3>
      <p>${p.couleur}</p>
      <p>${p.etat} (${p.garantie})</p>
      <p class="price">${money(p.prix)}</p>
    </div>`).join("");

  // clic sur une carte = afficher ses détails
  grid.querySelectorAll(".card").forEach(card =>
    card.addEventListener("click", () => showDetails(Number(card.dataset.id))));
}

function showDetails(id) {
  const p = findProduct(id);
  const zone = document.getElementById("details");
  zone.innerHTML = `
    <img src="${p.image}" alt="${fullName(p)}">
    <h2>${fullName(p)}</h2>
    <p>${p.couleur} - ${p.etat} (${p.garantie})</p>
    <p class="price">${money(p.prix)}</p>
    <p>${p.description}</p>
    <button class="btn" id="add">Ajouter à l'achat</button>
    <p id="msg" class="ok"></p>`;
  zone.style.display = "block";
  zone.scrollIntoView({ behavior: "smooth" });

  document.getElementById("add").addEventListener("click", () => {
    addToCart(p.id);
    document.getElementById("msg").textContent = "Produit ajouté aux achats ✔";
  });
}

// ---------- Page Achats (achats.html) ----------
function renderAchats() {
  const cart = getCart();
  const liste = document.getElementById("achats-liste");
  const totalZone = document.getElementById("total");
  const form = document.getElementById("commande-form");

  if (cart.length === 0) {
    liste.innerHTML = "<p>Votre panier est vide.</p>";
    totalZone.textContent = "";
    form.style.display = "none";
    return;
  }
  form.style.display = "block";

  let total = 0;
  liste.innerHTML = cart.map(l => {
    const p = findProduct(l.id);
    const ligneTotal = p.prix * l.qty;
    total += ligneTotal;
    return `
      <div class="achat">
        <img src="${p.image}" alt="${fullName(p)}">
        <h3>${fullName(p)}</h3>
        <p>${p.couleur} - ${p.etat} (${p.garantie})</p>
        <p>Prix : ${money(p.prix)} &times; ${l.qty}</p>
        <p><b>${money(ligneTotal)}</b></p>
        <button class="btn danger" data-id="${p.id}">Supprimer</button>
      </div>`;
  }).join("");
  totalZone.textContent = "Total : " + money(total);

  // chaque bouton supprime SON produit, puis on réaffiche
  liste.querySelectorAll("button[data-id]").forEach(b =>
    b.addEventListener("click", () => {
      removeFromCart(Number(b.dataset.id));
      renderAchats();
    }));
}

// envoyer la commande au serveur (api/order.php) avec fetch en POST
async function envoyerCommande(event) {
  event.preventDefault();                        // empêche le rechargement de la page
  const msg = document.getElementById("order-msg");
  const body = {
    nom: document.getElementById("nom").value,
    telephone: document.getElementById("telephone").value,
    items: getCart()                              // [{id, qty}] : le prix n'est PAS envoyé
  };
  try {
    const response = await fetch("api/order.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Erreur");
    saveCart([]);                                 // commande OK : on vide le panier
    renderAchats();
    msg.className = "ok";
    msg.textContent = "Commande n°" + result.order_id + " enregistrée. Total : " + money(Number(result.total));
    document.getElementById("commande-form").reset();
  } catch (e) {
    msg.className = "error";
    msg.textContent = e.message;
  }
}

// ---------- Démarrage ----------
document.addEventListener("DOMContentLoaded", async () => {
  renderNavbar();
  try {
    await loadProducts();
  } catch (e) {
    document.querySelector("main").innerHTML =
      "<p class='error'>Impossible de charger les produits. Vérifiez que XAMPP (Apache + MySQL) est démarré et que la base est importée.</p>";
    return;
  }
  const page = document.body.dataset.page;
  if (page === "catalogue") renderCatalogue();
  if (page === "achats") {
    renderAchats();
    document.getElementById("commande-form").addEventListener("submit", envoyerCommande);
  }
});
