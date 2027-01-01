const track = document.querySelector('#track');
const layer = document.querySelector('#scroll-layer');
const lines = document.querySelector('#lines');
const caret = document.querySelector('#caret');
const reading = document.querySelector('#reading');
export const input = document.querySelector('#input');
let nodes = [];
let row = 0;
let animation = 0;
let snapFrame;
let current;

function append(words) {
  const fragment = document.createDocumentFragment();
  for (const text of words) {
    const word = document.createElement('span');
    word.className = 'word';
    for (const letter of text) {
      const span = document.createElement('span');
      span.textContent = letter;
      word.append(span);
    }
    fragment.append(word);
    nodes.push(word);
  }
  lines.append(fragment);
}

function paint(index) {
  const word = nodes[index];
  const target = current.targets[index];
  const typed = current.typed[index] ?? '';
  while (word.childElementCount > Math.max(typed.length, target.length)) word.lastChild.remove();
  for (let j = 0; j < Math.max(typed.length, target.length); j++) {
    if (!word.children[j]) word.append(document.createElement('span'));
    const letter = word.children[j];
    if (j >= target.length) {
      letter.textContent = typed[j];
      letter.className = 'extra';
    } else {
      const state =
        j < typed.length
          ? target[j] === typed[j]
            ? 'right'
            : 'wrong'
          : index < current.index
            ? 'missed'
            : '';
      if (letter.className !== state) letter.className = state;
    }
  }
}

function place(snap = false) {
  if (!current || !track.clientWidth) return;
  const word = nodes[current.index];
  const lineHeight = parseFloat(getComputedStyle(track).lineHeight);
  const nextRow = Math.round(word.offsetTop / lineHeight);
  const visible = Math.round(track.clientHeight / lineHeight);
  const lastRow = Math.round(nodes.at(-1).offsetTop / lineHeight);
  const offset = Math.max(0, Math.min(nextRow - 1, lastRow - visible + 1));
  if (snap || nextRow !== row) {
    track.classList.add('snap');
    track.classList.toggle('resize', snap);
    cancelAnimationFrame(snapFrame);
    snapFrame = requestAnimationFrame(() => track.classList.remove('snap', 'resize'));
  }
  row = nextRow;
  const shift = offset * lineHeight;
  const width = word.getBoundingClientRect().width / word.childElementCount;
  const x = word.offsetLeft + current.word.length * width;
  const overflow = Math.max(0, x + caret.offsetWidth + 1 - track.clientWidth);
  const y = nextRow * lineHeight;
  // Text and caret share the vertical motion while horizontal movement stays independent.
  layer.style.transform = 'translate3d(' + -overflow + 'px,' + -shift + 'px,0)';
  caret.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  input.style.transform = 'translate(' + (x - overflow) + 'px,' + (y - shift) + 'px)';
}

export function render(session) {
  current = session;
  nodes = [];
  lines.replaceChildren();
  append(session.targets);
  reading.textContent = session.targets.slice(0, 50).join(' ');
  place(true);
}

export function update(previous) {
  if (previous !== current.index) paint(previous);
  paint(current.index);
  if (nodes.length < current.targets.length) append(current.targets.slice(nodes.length));
  if (current.index !== previous && current.index % 20 === 0) {
    reading.textContent = current.targets.slice(current.index, current.index + 50).join(' ');
  }
  cancelAnimationFrame(animation);
  animation = requestAnimationFrame(() => place());
}

new ResizeObserver(() => place(true)).observe(track);

export function plot(samples) {
  const chart = document.querySelector('#plot');
  chart.replaceChildren();
  const ceiling = Math.max(10, Math.ceil(Math.max(...samples.map((p) => p.speed)) / 10) * 10);
  function add(tag, attributes, label) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (label !== undefined) element.textContent = label;
    chart.append(element);
    return element;
  }
  const duration = Math.max(1, samples.at(-1).time);
  for (const scale of [0, 0.5, 1]) {
    const y = 132 - 118 * scale;
    add('line', { x1: 64, x2: 610, y1: y, y2: y, stroke: 'var(--rule)' });
    add(
      'text',
      { x: 57, y: y + 4, fill: 'currentColor', 'text-anchor': 'end' },
      Math.round(scale * ceiling),
    );
    add(
      'text',
      { x: 64 + scale * 512, y: 155, fill: 'currentColor', 'text-anchor': 'middle' },
      +((scale * duration) / 1000).toFixed(1) + 's',
    );
  }
  const points = samples.map(
    ({ time, speed }) => 64 + (512 * time) / duration + ',' + (132 - (speed * 118) / ceiling),
  );
  add('polygon', {
    points: '64,132 ' + points.join(' ') + ' 576,132',
    fill: 'var(--accent)',
    opacity: 0.08,
  });
  add('polyline', {
    points: points.join(' '),
    fill: 'none',
    stroke: 'var(--accent)',
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  });
}
