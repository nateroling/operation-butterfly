// Bare layer viewer: renders every layer once into its own buffer, then
// composites the visible ones. Show/hide and solo are instant because only
// the cheap composite step re-runs.
import { PAGE } from '../art/geometry.js';
import { renderLayers } from '../art/render.js';
import { composite, toRGBA } from '../art/lib/buffer.js';

const canvas = document.getElementById('page');
const ctx = canvas.getContext('2d');
const list = document.getElementById('layers');
const zoomSel = document.getElementById('zoom');
const statusEl = document.getElementById('status');

const t0 = performance.now();
const rendered = renderLayers();
const totalMs = performance.now() - t0;

const visible = rendered.map(() => true);
let solo = -1;

canvas.width = PAGE.w;
canvas.height = PAGE.h;

function draw() {
  const shown = rendered.filter((_, i) => (solo >= 0 ? i === solo : visible[i])).map((r) => r.buffer);
  const page = composite(shown, PAGE.w, PAGE.h);
  const { width, height, bytes } = toRGBA(page, 1);
  ctx.putImageData(new ImageData(bytes, width, height), 0, 0);
  const z = Number(zoomSel.value);
  canvas.style.width = `${PAGE.w * z}px`;
  canvas.style.height = `${PAGE.h * z}px`;
  syncList();
}

function syncList() {
  list.querySelectorAll('li').forEach((li, i) => {
    li.querySelector('input').checked = visible[i];
    li.querySelector('input').disabled = solo >= 0;
    li.querySelector('button.solo').setAttribute('aria-pressed', String(solo === i));
  });
}

rendered.forEach(({ layer, ms }, i) => {
  const li = document.createElement('li');
  if (layer.todo) li.classList.add('todo');
  li.innerHTML = `
    <span class="num">${i + 1}</span>
    <input type="checkbox" aria-label="Show ${layer.name}">
    <span class="name"></span>
    <span class="ms">${layer.todo ? 'todo' : `${ms.toFixed(0)} ms`}</span>
    <button type="button" class="solo" aria-pressed="false" title="Show only this layer">solo</button>`;
  li.querySelector('.name').textContent = layer.name;
  li.querySelector('input').addEventListener('change', (e) => { visible[i] = e.target.checked; draw(); });
  li.querySelector('button.solo').addEventListener('click', () => { solo = solo === i ? -1 : i; draw(); });
  list.appendChild(li);
});

document.getElementById('show-all').addEventListener('click', () => { visible.fill(true); solo = -1; draw(); });
zoomSel.addEventListener('change', draw);

document.getElementById('export').addEventListener('click', () => {
  // Exports what is currently visible, at print scale.
  const shown = rendered.filter((_, i) => (solo >= 0 ? i === solo : visible[i])).map((r) => r.buffer);
  const { width, height, bytes } = toRGBA(composite(shown, PAGE.w, PAGE.h), PAGE.printScale, 0x000000ff);
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  c.getContext('2d').putImageData(new ImageData(bytes, width, height), 0, 0);
  c.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'operation-butterfly.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});

statusEl.textContent = `Rendered ${rendered.length} layers in ${totalMs.toFixed(0)} ms.`;
draw();
