const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.scale(dpr, dpr);

  // resizing resets these, so set them here every time
  ctx.strokeStyle = '#ffffff';  // chalk white
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ---- Chalk drawing ----
const chalk = {
  color: '245,245,240',  // RGB of the chalk
  size: 6                // brush diameter in px
};

// scatter tiny specks inside a circle around (x, y)
function chalkDab(x, y) {
  const r = chalk.size / 2;
  const count = Math.ceil(r * r);        // bigger brush = more specks

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * r;   // sqrt keeps the spread even
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist;

    // random opacity and size make it look grainy
    ctx.fillStyle = `rgba(${chalk.color}, ${0.25 + Math.random() * 0.6})`;
    ctx.fillRect(px, py, 1 + Math.random(), 1 + Math.random());
  }
}

// dab repeatedly along the line from the last point to the new one
function chalkLine(x0, y0, x1, y1) {
  const step = 1.5;                       // px between dabs
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.floor(dist / step));

  for (let i = 1; i <= n; i++) {
    const t = i / n;
    chalkDab(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  }
}

let drawing = false;
let lastX = 0, lastY = 0;

canvas.addEventListener('pointerdown', (e) => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  lastX = e.offsetX;
  lastY = e.offsetY;
  chalkDab(lastX, lastY);
});

canvas.addEventListener('pointermove', (e) => {
  if (!drawing) return;
  chalkLine(lastX, lastY, e.offsetX, e.offsetY);
  lastX = e.offsetX;
  lastY = e.offsetY;
});

function stopDrawing() { drawing = false; }
canvas.addEventListener('pointerup', stopDrawing);
canvas.addEventListener('pointercancel', stopDrawing);
