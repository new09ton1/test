// 상품 목록 (이름 · 가격은 모두 예시)
// images 폴더에 사진이 없어서 그림 문자(이모지)로 대신 보여 줍니다.
const products = [
  { id: 1, icon: "☕", name: "[예시] 도톰한 머그컵", desc: "두 손으로 감싸 쥐기 좋은 컵", price: 12000 },
  { id: 2, icon: "🧶", name: "[예시] 털실 무릎 담요", desc: "소파 위에 툭 걸쳐 두는 담요", price: 29000 },
  { id: 3, icon: "🕯️", name: "[예시] 은은한 향초", desc: "저녁에 켜 두는 작은 불빛", price: 15000 },
  { id: 4, icon: "🍞", name: "[예시] 원목 쟁반", desc: "빵과 차를 올려 두는 나무 쟁반", price: 22000 },
  { id: 5, icon: "🧵", name: "[예시] 손뜨개 컵받침", desc: "알록달록 두 장 묶음", price: 8000 },
  { id: 6, icon: "🧺", name: "[예시] 라탄 바구니", desc: "자잘한 물건을 담아 두는 바구니", price: 19000 }
];

// 브라우저에 저장할 때 쓰는 이름
const CART_KEY = "ttasum-cart";
const ORDER_KEY = "ttasum-orders";

// 저장된 내용 불러오기 (없으면 빈 값)
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "{}");     // { 상품번호: 개수 }
let orders = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");  // [ {시간, 내용, 합계} ]

function save() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
}

function won(n) {
  return n.toLocaleString("ko-KR") + "원";
}

function findProduct(id) {
  return products.find(p => p.id === Number(id));
}

// ── 기본 기능 : 상품 목록 보여 주기 + '담기' ──
function showProducts() {
  const box = document.getElementById("product-list");
  box.innerHTML = "";
  products.forEach(p => {
    const card = document.createElement("article");
    card.className = "product";
    card.innerHTML = `
      <div class="thumb" aria-hidden="true">${p.icon}</div>
      <h3>${p.name}</h3>
      <p class="desc">${p.desc}</p>
      <p class="price">${won(p.price)} <small>[예시]</small></p>
      <button class="btn btn-add" type="button">장바구니에 담기</button>
    `;
    const btn = card.querySelector(".btn-add");
    btn.addEventListener("click", () => {
      cart[p.id] = (cart[p.id] || 0) + 1;
      save();
      showCart();
      btn.textContent = "담았어요 ✓";
      btn.classList.add("added");
      setTimeout(() => {
        btn.textContent = "장바구니에 담기";
        btn.classList.remove("added");
      }, 900);
    });
    box.appendChild(card);
  });
}

// ── 추가 기능 : 장바구니 + 체험 결제 ──
function showCart() {
  const list = document.getElementById("cart-list");
  list.innerHTML = "";
  let count = 0;
  let total = 0;

  Object.keys(cart).forEach(id => {
    const p = findProduct(id);
    const qty = cart[id];
    if (!p || qty <= 0) return;
    count += qty;
    total += p.price * qty;

    const li = document.createElement("li");
    li.innerHTML = `
      <span>${p.icon} ${p.name}</span>
      <span class="qty">
        <button class="btn-small" type="button" data-act="minus" aria-label="하나 빼기">−</button>
        <span>${qty}개</span>
        <button class="btn-small" type="button" data-act="plus" aria-label="하나 더하기">+</button>
      </span>
    `;
    li.querySelector('[data-act="minus"]').addEventListener("click", () => changeQty(id, -1));
    li.querySelector('[data-act="plus"]').addEventListener("click", () => changeQty(id, 1));
    list.appendChild(li);
  });

  if (count === 0) {
    list.innerHTML = '<li class="empty">장바구니가 비어 있어요. 위에서 상품을 담아 보세요.</li>';
  }

  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-total").textContent = won(total);
  document.getElementById("pay-btn").disabled = count === 0;
}

function changeQty(id, diff) {
  cart[id] = (cart[id] || 0) + diff;
  if (cart[id] <= 0) delete cart[id];
  save();
  showCart();
}

function showOrders() {
  const list = document.getElementById("order-list");
  list.innerHTML = "";
  if (orders.length === 0) {
    list.innerHTML = '<li class="empty">아직 체험 주문이 없어요.</li>';
    return;
  }
  orders.slice().reverse().forEach(o => {
    const li = document.createElement("li");
    li.textContent = `${o.time} · ${o.items} · 합계 ${won(o.total)} (체험)`;
    list.appendChild(li);
  });
}

document.getElementById("pay-btn").addEventListener("click", () => {
  const ids = Object.keys(cart);
  if (ids.length === 0) return;

  let total = 0;
  const items = ids.map(id => {
    const p = findProduct(id);
    total += p.price * cart[id];
    return `${p.name.replace("[예시] ", "")} ${cart[id]}개`;
  }).join(", ");

  orders.push({ time: new Date().toLocaleString("ko-KR"), items: items, total: total });
  cart = {};
  save();
  showCart();
  showOrders();

  const msg = document.getElementById("pay-message");
  msg.textContent = "체험 결제가 완료되었어요! (실제로 결제되지 않았습니다)";
  msg.hidden = false;
});

// ── 맨 아래 : 체험 데이터 지우기 ──
document.getElementById("reset-btn").addEventListener("click", () => {
  localStorage.removeItem(CART_KEY);
  localStorage.removeItem(ORDER_KEY);
  cart = {};
  orders = [];
  showCart();
  showOrders();
  const msg = document.getElementById("pay-message");
  msg.textContent = "체험 데이터를 모두 지웠어요.";
  msg.hidden = false;
});

// 처음 열었을 때 화면 그리기
showProducts();
showCart();
showOrders();
