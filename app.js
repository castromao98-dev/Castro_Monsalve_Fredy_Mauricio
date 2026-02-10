// =====================
// 1) Deportes a rankear
// =====================

const deportes = [
  "Fútbol",
  "Baloncesto",
  "Béisbol",
  "Tenis",
  "Fórmula 1",
  "Boxeo",
  "MMA / UFC",
  "Ciclismo",
  "eSports",
  "Atletismo"
];

// =====================
// 2) Segmentos y contexto
// =====================

const segmentos = {
  J: "Jóvenes",
  A: "Adultos",
  F: "Fanáticos",
  C: "Público casual",
  D: "Audiencia digital"
};

const contextos = {
  L: "¿Cuál se ve más en streaming en vivo?",
  R: "¿Cuál genera más clips y resúmenes?",
  S: "¿Cuál domina redes sociales?",
  N: "¿Cuál genera más noticias?"
};

// =====================
// 3) Parámetros Elo
// =====================

const RATING_INICIAL = 1000;
const K = 32;

// =====================
// 4) Estado
// =====================

const STORAGE_KEY = "sportmash_bw_v1";

function defaultState() {
  const buckets = {};
  for (const s in segmentos) {
    for (const c in contextos) {
      const key = `${s}__${c}`;
      buckets[key] = {};
      deportes.forEach(d => buckets[key][d] = RATING_INICIAL);
    }
  }
  return { buckets };
}

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// =====================
// 5) Elo
// =====================

function expectedScore(ra, rb) {
  return 1 / (1 + Math.pow(10, (rb - ra) / 400));
}

function updateElo(bucket, a, b, winner) {
  const ra = bucket[a];
  const rb = bucket[b];

  const ea = expectedScore(ra, rb);
  const eb = expectedScore(rb, ra);

  bucket[a] = ra + K * ((winner === "A" ? 1 : 0) - ea);
  bucket[b] = rb + K * ((winner === "B" ? 1 : 0) - eb);
}

// =====================
// 6) UI
// =====================

const segmentSelect = document.getElementById("segmentSelect");
const contextSelect = document.getElementById("contextSelect");
const labelA = document.getElementById("labelA");
const labelB = document.getElementById("labelB");
const questionEl = document.getElementById("question");
const topBox = document.getElementById("topBox");

function fillSelect(el, obj) {
  for (const k in obj) {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = obj[k];
    el.appendChild(opt);
  }
}

fillSelect(segmentSelect, segmentos);
fillSelect(contextSelect, contextos);

let currentA, currentB;

function newDuel() {
  currentA = deportes[Math.floor(Math.random() * deportes.length)];
  do {
    currentB = deportes[Math.floor(Math.random() * deportes.length)];
  } while (currentA === currentB);

  labelA.textContent = currentA;
  labelB.textContent = currentB;
  questionEl.textContent = contextos[contextSelect.value];
}

function vote(winner) {
  const key = `${segmentSelect.value}__${contextSelect.value}`;
  updateElo(state.buckets[key], currentA, currentB, winner);
  saveState();
  renderTop();
  newDuel();
}

function renderTop() {
  const key = `${segmentSelect.value}__${contextSelect.value}`;
  const rows = Object.entries(state.buckets[key])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  topBox.innerHTML = rows.map((r, i) => `
    <div class="toprow">
      <div>${i + 1}. ${r[0]}</div>
      <div>${r[1].toFixed(1)}</div>
    </div>
  `).join("");
}

document.getElementById("btnA").onclick = () => vote("A");
document.getElementById("btnB").onclick = () => vote("B");
document.getElementById("btnNewPair").onclick = newDuel;
document.getElementById("btnShowTop").onclick = renderTop;
document.getElementById("btnReset").onclick = () => {
  if (confirm("¿Borrar ranking?")) {
    state = defaultState();
    saveState();
    renderTop();
    newDuel();
  }
};

newDuel();
renderTop();
