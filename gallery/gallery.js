/* global CARDS, VARIANTS, REPO */
const K = window.PartsKit;
const byId = id => document.getElementById(id);
const pressed = button => button.getAttribute('aria-pressed') === 'true';
const setPressed = (button, on) => button.setAttribute('aria-pressed', String(on));
const theme = byId('theme');
K.setTokenMode('vars');

function setDark(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  setPressed(theme, dark);
}
setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
theme.onclick = () => setDark(!pressed(theme));

const dialog = byId('inspector');
const timers = new Map();
async function copy(text) {
  const toast = (dialog.open ? dialog : document.body).querySelector(':scope > .toast');
  try {
    await window.navigator.clipboard.writeText(text);
    toast.textContent = 'Copied to clipboard';
  } catch {
    // Some browsers block clipboard access on file: pages.
    window.prompt('Copy this text', text);
    return;
  }
  window.clearTimeout(timers.get(toast));
  toast.hidden = false;
  timers.set(
    toast,
    window.setTimeout(() => {
      toast.hidden = true;
    }, 1800),
  );
}
byId('install').onclick = () => copy(byId('cmd').textContent);

// Place each part by its first pin, in pitches. All five share a scale and a grid.
const power = byId('power');
function bench() {
  const on = pressed(power);
  const pitch = K.PITCH;
  function place(id, options, col, row) {
    const art = K.scopeIds(K.drawPart(id, options), `sample-${col}-`);
    const { x, y } = art.pins[0];
    return art.svg.replace('<svg ', `<svg x="${col * pitch - x}" y="${row * pitch - y}" overflow="visible" `);
  }
  byId('samples').innerHTML =
    `<svg viewBox="0 0 ${54 * pitch} ${26 * pitch}" role="img" aria-label="Uno-class board, ultrasonic ranger and three LEDs, ${on ? 'lit' : 'unlit'}">
    <defs><pattern id="dots" patternUnits="userSpaceOnUse" x="-1" y="-1" width="${pitch}" height="${pitch}"><circle cx="1" cy="1" r=".7" fill="var(--canvas-grid)"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#dots)"/>
    ${place('uno-class-board', { indicators: { power: on, user: on } }, 12, 3)}
    ${place('ultrasonic-ranger', {}, 41, 14)}
    ${['red', 'yellow', 'green'].map((color, i) => place('led-5-mm', { color, on }, 37 + i * 6, 23)).join('')}
  </svg>`;
}
power.onclick = () => {
  setPressed(power, !pressed(power));
  bench();
};
bench();

function callFor(id, options = {}) {
  const args = Object.keys(options).length ? `, ${JSON.stringify(options)}` : '';
  return `drawPart('${id}'${args})`;
}

const variant = byId('variant');
const pin = byId('pin');
const viewport = byId('viewport');
const drawing = byId('drawing');
const zoom = byId('zoom');
let part, artwork;

function inspect(entry) {
  part = entry;
  byId('family').textContent = K.FAMILY_TITLES[part.family];
  byId('part-name').textContent = part.name;
  variant.replaceChildren(...VARIANTS[part.id].map((v, i) => new window.Option(v.label, i)));
  variant.disabled = variant.length === 1;
  setPressed(zoom, false);
  dialog.showModal();
  changeView('');
}

function changeView(selectedPin) {
  const { options, file } = VARIANTS[part.id][variant.selectedIndex];
  artwork = K.scopeIds(K.imageArtwork(K.drawPart(part.id, options)), 'preview-');
  byId('code').textContent = callFor(part.id, options);
  // Local files have opaque origins. A data URL also lets the gallery run
  // without the images directory and keeps page theme variables out of the file.
  const download = byId('download');
  download.download = file;
  download.href = K.withTokenMode('values', () => K.toDataUrl(K.drawPart(part.id, options)));
  pin.replaceChildren(
    new window.Option(artwork.pins.length ? 'Select a pin' : 'No pins', ''),
    ...artwork.pins.map((p, i) => new window.Option(p.name, i)),
  );
  pin.disabled = !artwork.pins.length;
  pin.selectedIndex = artwork.pins.findIndex(p => p.name === selectedPin) + 1;
  render();
}

function render() {
  if (!dialog.open || !artwork) return;
  const { width, height } = artwork;
  const fit = Math.min(10, (viewport.clientWidth - 56) / width, (viewport.clientHeight - 56) / height);
  const scale = fit * (pressed(zoom) ? 2 : 1);
  drawing.replaceChildren();
  K.mount(drawing, artwork, { scale });
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
  showPin();
}
new window.ResizeObserver(render).observe(viewport);
variant.onchange = () => changeView(artwork.pins[pin.value]?.name);
zoom.onclick = () => {
  setPressed(zoom, !pressed(zoom));
  render();
};

function showPin() {
  const box = drawing.querySelector('.pk-art');
  box.querySelector('.marker')?.remove();
  const { width, height, pins } = artwork;
  const selected = pins[pin.value];
  byId('details').textContent = selected
    ? `${[selected.name, selected.number && 'Pin ' + selected.number, selected.role || selected.signal, selected.polarity, selected.activeLow && 'Active low', ...(selected.aliases || [])].filter(Boolean).join(' · ')} · x ${selected.x} px · y ${selected.y} px from image top left`
    : `${width} × ${height} px · ${pins.length} ${pins.length === 1 ? 'pin' : 'pins'}`;
  if (!selected) return;
  const marker = document.createElement('span');
  marker.className = 'marker';
  marker.style.left = `${(100 * selected.x) / width}%`;
  marker.style.top = `${(100 * selected.y) / height}%`;
  box.append(marker);
  // Pan only the drawing. Scrolling the dialog would hide the controls on short screens.
  const bounds = viewport.getBoundingClientRect();
  const dot = marker.getBoundingClientRect();
  viewport.scrollLeft += dot.left + dot.width / 2 - bounds.left - viewport.clientWidth / 2;
  viewport.scrollTop += dot.top + dot.height / 2 - bounds.top - viewport.clientHeight / 2;
}
pin.onchange = showPin;
// The selector also works with a keyboard and for pins too close to pick at this zoom.
drawing.onclick = event => {
  const box = drawing.querySelector('.pk-art').getBoundingClientRect();
  let distance = 16;
  let index = 0;
  artwork.pins.forEach(({ x, y }, i) => {
    const d = Math.hypot(
      event.clientX - box.left - (x * box.width) / artwork.width,
      event.clientY - box.top - (y * box.height) / artwork.height,
    );
    if (d < distance) {
      distance = d;
      index = i + 1;
    }
  });
  pin.selectedIndex = index;
  showPin();
};
byId('copy-call').onclick = () => copy(byId('code').textContent);
byId('close').onclick = () => dialog.close();
dialog.onclose = () => {
  if (dialog.open) return;
  drawing.replaceChildren();
  artwork = null;
};

const query = byId('q');
const filters = new Map();
const groups = [];
let current = 'all';
function addFilter(key, label) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => {
    current = key;
    apply();
  };
  filters.set(key, button);
  byId('chips').append(button);
}
// Tile dimensions are fixed, so drawing just ahead of the viewport never shifts the list.
const pending = new Map();
const observer = new window.IntersectionObserver(
  entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      pending.get(target)?.();
      pending.delete(target);
    }
  },
  { rootMargin: '500px' },
);
function defer(target, draw) {
  pending.set(target, draw);
  observer.observe(target);
}
function tile(entry) {
  const el = byId('tile').content.firstElementChild.cloneNode(true);
  const stage = el.querySelector('.stage');
  defer(stage, () => {
    const art = K.scopeIds(K.drawPart(entry.id), entry.id + '-');
    stage.innerHTML = art.svg;
    stage.firstElementChild.style.width = `${Math.min(art.width * 3, (146 * art.width) / art.height)}px`;
  });
  el.querySelector('.name').textContent = entry.name;
  el.querySelector('.inspect').onclick = () => inspect(entry);
  const button = el.querySelector('.call');
  button.querySelector('span').textContent = entry.id;
  button.title = 'Copy ' + callFor(entry.id);
  button.setAttribute('aria-label', button.title);
  button.onclick = () => copy(callFor(entry.id));
  return { entry, el };
}
addFilter('all', 'All');
for (const family of K.FAMILIES) {
  const title = K.FAMILY_TITLES[family];
  addFilter(family, title);
  const section = document.createElement('section');
  section.className = 'family';
  section.innerHTML = `<h3>${title}</h3><div class="grid"></div>`;
  const tiles = K.CATALOG.filter(entry => entry.family === family).map(tile);
  section.lastChild.append(...tiles.map(t => t.el));
  byId('families').append(section);
  groups.push({ family, section, tiles });
}
function apply() {
  const term = query.value.trim().toLowerCase();
  const matches = new Set(K.searchParts(term));
  let count = 0;
  for (const [key, button] of filters) setPressed(button, current === key);
  for (const { family, section, tiles } of groups) {
    const before = count;
    for (const { entry, el } of tiles) {
      const visible =
        (current === 'all' || current === family) && (matches.has(entry) || entry.fn.toLowerCase().includes(term));
      el.hidden = !visible;
      if (visible) count++;
    }
    section.hidden = count === before;
  }
  byId('count').textContent = `${count} ${count === 1 ? 'part' : 'parts'}`;
  byId('empty').hidden = count !== 0;
}
query.oninput = apply;
byId('reset').onclick = () => {
  current = 'all';
  query.value = '';
  apply();
  query.focus();
};
apply();

// Draw the cards together so links and browser search land on stable rows. Give each
// mounted figure its own gradient ids even when a card repeats the same generator.
let figure = 0;
const cardKit = {
  ...K,
  mount(root, art, options) {
    return K.mount(root, K.scopeIds(art, `figure-${figure++}-`), options);
  },
};
function showCards() {
  if (byId('cards').childElementCount) return;
  for (const card of CARDS) {
    const section = document.createElement('section');
    section.className = 'card';
    section.id = 'card-' + card.name;
    section.innerHTML = `<header><h3>${card.name}</h3><a href="${REPO}/blob/main/project/generators/${card.name}/README.md">Read the card ↗</a></header><p></p><div class="shelf"><div class="pk-row"></div></div>`;
    const intro = section.querySelector('p');
    card.intro.split('`').forEach((text, i) => {
      if (i % 2) {
        const code = document.createElement('code');
        code.textContent = text;
        intro.append(code);
      } else intro.append(text);
    });
    byId('cards').append(section);
    const row = section.querySelector('.pk-row');
    try {
      card.draw(cardKit, row);
    } catch (error) {
      row.textContent = 'This card did not draw: ' + error.message;
    }
  }
}
for (const { name } of CARDS) {
  const item = document.createElement('li');
  item.innerHTML = `<a href="#card-${name}">${name}</a>`;
  byId('toc').append(item);
}
defer(byId('generators'), showCards);
function followCard() {
  const id = window.location.hash.slice(1);
  if (!id.startsWith('card-')) return;
  showCards();
  byId(id)?.scrollIntoView();
}
window.addEventListener('hashchange', followCard);
followCard();
