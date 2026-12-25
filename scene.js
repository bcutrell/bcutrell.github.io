(() => {
// The whole picture is painted small, then scaled up so every pixel shows.
const view = document.getElementById("scene"), out = view.getContext("2d");
const land = document.createElement("canvas"), g = land.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const SKY = ["#16343a", "#1a3f3f", "#1f4a44", "#2d5e51", "#54805f", "#a3a56b", "#e8bd72", "#f6d79a"];
const EDGE = [0, .22, .42, .58, .71, .82, .90, .96]; // where each sky band starts, 0 top to 1 horizon
const FAR = "#3b6a5b", MID = "#1f4648", NEAR = "#132c33", RIM = "#c79a5c", LIT = "#f3c56b";
let W, H, horizon, middle;

const box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

// x is measured from the middle of the city, height from the waterline.
function tower(x, w, h, color, windows = .3) {
  const left = middle + x, top = horizon - h;
  box(color, left, top, w, h);
  if (color === FAR) return;
  box(RIM, left, top, 1, h);
  for (let r = 3; r < h - 4; r += 3) for (let c = 2; c < w - 2; c += 2)
    if (noise(x * 31 + r * 7 + c * 3) < windows) box(LIT, left + c, top + r, 1, 1);
}

function city() {
  for (let i = -14; i < 15; i++) if (Math.abs(i * 13 + 154) > 22) tower(i * 13, 11, 9 + noise(i + 40) * 17, FAR);
  // Zakim Bridge: two forked towers and their fans of cables
  for (const x of [-112, -72]) {
    const px = middle + x;
    g.fillStyle = "#e9d9b4";
    for (let s = 1; s <= 9; s++) for (const d of [-1, 1])
      for (let k = 0; k <= s * 2; k++) g.fillRect(Math.round(px + d * k), Math.round(horizon - 36 + s + k * (27 - s) / (s * 2)), 1, 1);
    box(NEAR, px - 1, horizon - 42, 3, 20);
    for (let k = 0; k < 22; k++) { box(NEAR, px - 1 - k / 5, horizon - 22 + k, 2, 1); box(NEAR, px + k / 5, horizon - 22 + k, 2, 1); }
  }
  box(NEAR, middle - 134, horizon - 9, 84, 2);
  tower(-50, 13, 24, MID); tower(-38, 11, 33, MID);
  // Prudential: broad, with a crown and a mast
  tower(-28, 17, 54, MID, .4); box(NEAR, middle - 27, horizon - 50, 15, 2); box(MID, middle - 24, horizon - 57, 9, 3); box(MID, middle - 20, horizon - 69, 1, 12);
  tower(-12, 12, 30, MID);
  // 200 Clarendon: tall plain glass that catches the sky
  tower(0, 14, 66, "#2f6a70", 0); box("#4c8f8b", middle + 1, horizon - 65, 4, 65); box("#79b3a1", middle + 1, horizon - 65, 1, 65);
  tower(13, 13, 37, MID);
  // Custom House: stone shaft, clock, pyramid roof
  tower(29, 12, 45, "#7a6a50", .18); box("#8c7a5a", middle + 27, horizon - 34, 16, 2);
  for (let k = 0; k < 6; k++) box("#3c7a68", middle + 29 + k, horizon - 46 - k * 2, 12 - k * 2, 2);
  box("#f4ead6", middle + 33, horizon - 42, 4, 4); box(NEAR, middle + 35, horizon - 41, 1, 2);
  tower(43, 15, 41, MID); tower(60, 13, 50, MID, .36); tower(75, 16, 34, MID); tower(93, 12, 26, MID);
  // Low brick along the wharf
  for (let i = -5; i < 13; i++) tower(i * 10 - 2, 10, 8 + noise(i + 9) * 9, i % 3 ? NEAR : "#6d3a33", .22);
  box(NEAR, 0, horizon - 3, W, 3);
}

function build() {
  const size = innerWidth < 600 ? 3 : 4;
  W = view.width = land.width = Math.ceil(innerWidth / size);
  H = view.height = land.height = Math.ceil(innerHeight / size);
  horizon = Math.round(H * .8);
  middle = Math.round(W < 200 ? W * .4 : W * .62);
  for (let x = 0; x < W; x += 2) SKY.forEach((color, i) => {
    const wave = i ? Math.sin(x / 47 + i * 1.3) * 4 + Math.sin(x / 19 + i) * 1.5 : 0;
    const y = Math.round((EDGE[i] * horizon + wave * (1.4 - EDGE[i])) / 2) * 2;
    box(color, x, y, 2, horizon - y);
  });
  const sx = middle - 160, sy = horizon - 15; // off the left edge on narrow screens
  g.fillStyle = "#fff3d0";
  for (let y = -11; y <= 11; y++) { const r = Math.round(Math.sqrt(130 - y * y)); g.fillRect(sx - r, sy + y, r * 2, 1); }
  city();
  paint(0);
}

function paint(t) {
  out.drawImage(land, 0, 0);
  // Water: the picture above, flipped a row at a time and nudged sideways
  for (let d = 0; horizon + d < H; d++) {
    const shift = Math.round(Math.sin(d * .9 + t * 1.1) * (.6 + d * .07));
    const from = Math.max(0, Math.round(horizon - 1 - d * 1.5));
    out.drawImage(land, 0, from, W, 1, shift, horizon + d, W, 1);
    if (shift) out.drawImage(land, shift > 0 ? 0 : W - 1, from, 1, 1, shift > 0 ? 0 : W + shift, horizon + d, Math.abs(shift), 1);
  }
  out.fillStyle = "rgba(16,42,50,.56)"; out.fillRect(0, horizon, W, H - horizon);
  out.fillStyle = "#f6d79a";
  for (let i = 0; i < W / 9; i++) {
    const y = horizon + 2 + Math.floor(noise(i) * (H - horizon - 2));
    if (Math.sin(t * .8 + i * 2.4) > .35) out.fillRect(Math.floor(noise(i + 70) * W), y, 2 + i % 4, 1);
  }
  // Sailboat
  const bx = Math.round((W * .3 + t * .7) % (W + 30)) - 10, by = horizon + Math.round((H - horizon) * .45) + Math.round(Math.sin(t) * .6);
  const dot = (c, x, y, w, h) => { out.fillStyle = c; out.fillRect(bx + x, by + y, w, h); };
  for (let k = 0; k < 15; k++) { dot("#f4ead6", 1, -17 + k, 1 + Math.floor(k * .6), 1); if (k > 4) dot("#d9c7a0", -1 - Math.floor((k - 4) * .5), -17 + k, Math.floor((k - 4) * .5) + 1, 1); }
  dot("#10252b", 0, -18, 1, 17);
  dot("#e2503f", -7, -1, 18, 2); dot("#a93429", -5, 1, 14, 2);
}

let last = 0;
function tick(now) {
  if (now - last > 90) { last = now; paint(now / 1000); }
  if (!still.matches) requestAnimationFrame(tick);
}
addEventListener("resize", build);
still.addEventListener("change", () => requestAnimationFrame(tick));
build();
if (!still.matches) requestAnimationFrame(tick);
})();
