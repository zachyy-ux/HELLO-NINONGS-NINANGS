const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Toast message ---------- */
let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2500);
}

/* ---------- Snow (Pasko) and fireworks ---------- */
const sky = $("#sky"), ctx = sky.getContext("2d");
let theme = "pasko", sparks = [];
function resize() { sky.width = innerWidth; sky.height = innerHeight; }
resize();
addEventListener("resize", resize);

const flakes = Array.from({ length: 45 }, () => ({
  x: Math.random(), y: Math.random(), r: Math.random() * 2 + 1, v: Math.random() * 0.0012 + 0.0005
}));

function burst(x = Math.random() * sky.width, y = Math.random() * sky.height * 0.6) {
  if (calm) return;
  const colors = ["#f2c766", "#ff5468", "#ffffff", "#5fd39a", "#9d86ff"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, speed = Math.random() * 3 + 1.5;
    sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color });
  }
}
const show = (n) => { for (let i = 0; i < n; i++) setTimeout(burst, i * 250); };

function draw() {
  ctx.clearRect(0, 0, sky.width, sky.height);
  if (theme === "pasko") {
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (const f of flakes) {
      f.y = (f.y + f.v) % 1;
      ctx.beginPath();
      ctx.arc(f.x * sky.width, f.y * sky.height, f.r, 0, 7);
      ctx.fill();
    }
  }
  sparks = sparks.filter((p) => p.life > 0);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.life -= 0.016;
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 3, 3);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}
if (!calm) draw();

/* ---------- Theme switch ---------- */
function setTheme(name) {
  theme = name;
  document.documentElement.dataset.theme = name;
  $$(".switch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.theme === name));
}
$$(".switch button").forEach((b) => b.addEventListener("click", () => {
  setTheme(b.dataset.theme);
  if (theme === "bagongtaon") show(5);
}));

/* ---------- Countdown (Philippine time) ---------- */
const xmas = new Date("2026-12-25T00:00:00+08:00");
const afterXmas = new Date("2026-12-26T00:00:00+08:00");
const newYear = new Date("2027-01-01T00:00:00+08:00");
function tick() {
  const now = new Date();
  let target = null, label = "Happy New Year! 🎆";
  if (now < xmas) { target = xmas; label = "Pasko na sa loob ng"; }
  else if (now < afterXmas) label = "Maligayang Pasko! 🎄";
  else if (now < newYear) { target = newYear; label = "Bagong Taon na sa loob ng"; }
  $("#count-label").textContent = label;
  $("#count-grid").hidden = !target;
  if (!target) return;
  const s = Math.floor((target - now) / 1000);
  $("#d").textContent = Math.floor(s / 86400);
  $("#h").textContent = Math.floor(s / 3600) % 24;
  $("#m").textContent = Math.floor(s / 60) % 60;
  $("#s").textContent = s % 60;
}
tick();
setInterval(tick, 1000);
if (new Date() >= afterXmas) setTheme("bagongtaon");

/* ---------- Copy account number ---------- */
$$(".copy").forEach((btn) => btn.addEventListener("click", async () => {
  const el = btn.closest(".info").querySelector(".number");
  try {
    await navigator.clipboard.writeText(el.textContent.trim());
    toast("Nakopya na po! ✅");
  } catch {
    getSelection().selectAllChildren(el);   // fallback: highlight it
    toast("I-hold ang number para i-copy");
  }
}));

/* ---------- Enlarge QR ---------- */
const zoom = $("#zoom");
$$(".qr-box").forEach((box) => box.addEventListener("click", () => {
  const img = box.querySelector("img");
  zoom.querySelector("img").src = img.src;
  zoom.querySelector("img").alt = img.alt;
  zoom.showModal();
}));
zoom.addEventListener("click", (e) => { if (e.target === zoom) zoom.close(); });

/* ---------- Thank you, gift and fireworks ---------- */
$("#sent").addEventListener("click", () => { show(5); toast("Salamat po! God bless 💛"); });
$("#boom").addEventListener("click", () => show(6));

const wishes = [
  "Sana po ay laging puno ang inyong Noche Buena! 🍗",
  "Good health po sa buong pamilya ngayong 2027! 💪",
  "Sana po ay dumoble ang biyaya ninyo! ✨",
  "Masaya at payapang Pasko po sa inyo! 🕊️",
  "Sana po ay matupad ang mga wish ninyo! 🌟"
];
let last = -1;
$("#gift").addEventListener("click", () => {
  let i;
  do i = Math.floor(Math.random() * wishes.length); while (i === last);
  last = i;
  $("#wish").textContent = wishes[i];
  const r = $("#gift").getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2);
});

/* ---------- Fade sections in on scroll ---------- */
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$(".reveal").forEach((el) => seen.observe(el));
}
