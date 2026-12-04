const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);

  // nothing to do if the size hasn't actually changed
  if (canvas.width === w && canvas.height === h) return;

  // save the current drawing so a resize doesn't wipe it
  const saved = document.createElement('canvas');
  saved.width = canvas.width;
  saved.height = canvas.height;
  if (canvas.width && canvas.height) saved.getContext('2d').drawImage(canvas, 0, 0);

  canvas.width = w;
  canvas.height = h;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // restore at its original pixel size (top-left anchored, not stretched)
  if (saved.width && saved.height) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(saved, 0, 0);
    ctx.restore();
  }
}

resizeCanvas();
new ResizeObserver(resizeCanvas).observe(canvas);

// ---- Chalk drawing ----


// scatter tiny specks inside a circle around (x, y)
function chalkDab(x, y) {
  const radius = chalk.size / 2;
  const count = Math.ceil(radius * radius);
  
  if (chalk.erase) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,1)';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; // always restore
    return;
  }

  //generate random angle and random distance from click. make a dab at that point
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * radius;
    const newx = (dist * Math.cos(angle)) + x; //x=rcos(a)
    const newy = (dist * Math.sin(angle)) + y; //y=rsin(a)

    // random opacity and size make it look grainy
    ctx.fillStyle = `rgba(${chalk.color}, ${0.15 + Math.random()})`;
    ctx.fillRect(newx, newy, 1 + Math.random(), 1 + Math.random());
  }
}

// dab repeatedly along the line from the last point to the new one
function chalkLine(x0, y0, x1, y1) {
  const step = 1.5;  
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.floor(dist / step));

  for (let i = 1; i <= n; i++) {
    const t = i / n;
    let xdiff = x1 - x0;
    let xstep = xdiff * t;
    let ydiff = y1 - y0;
    let ystep = ydiff * t;
    chalkDab(x0 + xstep, y0 + ystep);
  }
}

let drawing = false;
let lastX = 0, lastY = 0;

// chalk properties
const tools ={
  white: {color: '245,245,240', size: 4, erase: false},
  pink: {color: '242,139,92', size: 4, erase: false},
  blue: {color: '48,45,239', size: 4, erase: false},
  thick: {color: '245,245,240', size: 8, erase: false},
  erase: {color: '0,0,0', size: 16, erase: true},
}
let chalk = tools.white;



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

document.querySelectorAll('#toolbar button').forEach(btn => {
  btn.addEventListener('click', () => {
    chalk = tools[btn.dataset.tool];
  });
});

function stopDrawing() { drawing = false; }
canvas.addEventListener('pointerup', stopDrawing);
canvas.addEventListener('pointercancel', stopDrawing);
