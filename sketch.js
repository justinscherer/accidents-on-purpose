// accidents on purpose — p5.js sketch
// a full-viewport field of dark cells; white squares swell and shrink inside them
// as a drifting Perlin noise field passes through

const CELL = 8;            // cell size (px)

// noise ripple
const NOISE_SCALE = 0.12;  // spatial frequency of the field (per cell)
const DRIFT = 0.000216;    // sideways flow of the field, per ms
const EVOLVE = 0.000288;   // how fast the field changes shape, per ms
const WHITE_START = 0.494; // noise value where a white square starts to appear (lower = more white)
const WHITE_FULL = 0.594;  // noise value where it fills its whole cell

const DARK = '#1e232a';    // the field's dark colour

// statement text grows until the block fills the screen height, minus this margin top and bottom
const FIT_MARGIN = 0.05;   // fraction of viewport height

let cols = 0, rows = 0;    // cells needed to cover the viewport
let offX = 0, offY = 0;    // grid offset so the partial edge cells are split evenly

function setup() {
  const c = createCanvas(windowWidth, windowHeight);
  c.parent('stage');
  pixelDensity(1);
  layout();
  fitStatement();
  // re-fit once the web font is in, since the fallback measures differently
  document.fonts.ready.then(fitStatement);
  document.fonts.addEventListener('loadingdone', fitStatement);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  layout();
  fitStatement();
}

// largest font size (px) at which the statement, at its fixed width, still fits the screen height
function fitStatement() {
  const el = document.querySelector('.statement');
  if (!el) return;
  const target = window.innerHeight * (1 - FIT_MARGIN * 2);
  let lo = 4, hi = 400;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + 'px';
    if (el.offsetHeight <= target) lo = mid;
    else hi = mid;
  }
  el.style.fontSize = lo + 'px';
}

function layout() {
  cols = Math.ceil(width / CELL) + 1;
  rows = Math.ceil(height / CELL) + 1;
  offX = -Math.round((cols * CELL - width) / 2);
  offY = -Math.round((rows * CELL - height) / 2);
}

function draw() {
  const ctx = drawingContext;
  const t = millis();
  const dx = t * DRIFT, z = t * EVOLVE;
  const band = WHITE_FULL - WHITE_START;

  // raw canvas calls below; save/restore so p5's cached fill colour stays valid
  ctx.save();
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, width, height);

  // white squares grow from each cell's centre as the noise value rises,
  // capped at the cell size so they never overlap a neighbour
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let r = 0; r < rows; r++) {
    const y0 = offY + r * CELL;
    for (let c = 0; c < cols; c++) {
      const v = noise(c * NOISE_SCALE + dx, r * NOISE_SCALE, z);
      if (v <= WHITE_START) continue;
      const s = CELL * Math.min(1, (v - WHITE_START) / band);
      const x0 = offX + c * CELL;
      ctx.rect(x0 + (CELL - s) / 2, y0 + (CELL - s) / 2, s, s);
    }
  }
  ctx.fill();
  ctx.restore();
}
