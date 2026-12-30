const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// Picture 1: a magnifier that follows the pointer, a finger, or the arrow keys.
{
  const ZOOM = 2.5;
  const frame = document.querySelector('#loupe');
  const lens = frame.querySelector('.lens');
  const copy = frame.querySelector('img').cloneNode();
  copy.alt = '';
  lens.append(copy);

  // Lens centre, as a share of the frame, so it survives a resize.
  let x = 0.38, y = 0.56;

  const draw = () => {
    const w = frame.clientWidth, h = frame.clientHeight;
    const r = lens.offsetWidth / 2, inner = lens.clientWidth / 2;
    copy.style.width = w + 'px';
    copy.style.height = h + 'px';
    copy.style.transform =
      `translate(${inner - x * w * ZOOM}px, ${inner - y * h * ZOOM}px) scale(${ZOOM})`;
    lens.style.transform = `translate(${x * w - r}px, ${y * h - r}px)`;
  };
  const moveTo = (nx, ny) => { x = clamp(nx, 0, 1); y = clamp(ny, 0, 1); draw(); };
  const follow = e => {
    const box = frame.getBoundingClientRect();
    moveTo((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  };

  // A mouse moves the lens by hovering. A finger drags the lens, or taps to place
  // it, so swiping elsewhere on the photo still scrolls the page.
  frame.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || lens.hasPointerCapture(e.pointerId)) follow(e);
  });
  lens.addEventListener('pointerdown', e => lens.setPointerCapture(e.pointerId));
  frame.addEventListener('click', e => { if (e.detail) follow(e); });
  lens.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    moveTo(x + step[0] * 0.03, y + step[1] * 0.03);
  });
  new ResizeObserver(draw).observe(frame);
}

// Picture 2: drag to compare. The range input provides keyboard control.
{
  const frame = document.querySelector('#compare');
  const range = frame.querySelector('input');
  const draw = () => frame.style.setProperty('--x', range.value + '%');
  const follow = e => {
    const box = frame.getBoundingClientRect();
    range.value = clamp((e.clientX - box.left) / box.width, 0, 1) * 100;
    draw();
  };
  let startX = 0, dragging = false;
  frame.addEventListener('pointerdown', e => {
    frame.setPointerCapture(e.pointerId);
    startX = e.clientX;
    dragging = e.pointerType === 'mouse';
    if (dragging) follow(e);
  });
  // A finger must move sideways first, so scrolling past leaves the slider alone.
  frame.addEventListener('pointermove', e => {
    if (!e.buttons) return;
    if (Math.abs(e.clientX - startX) > 5) dragging = true;
    if (dragging) follow(e);
  });
  frame.addEventListener('click', follow);
  range.addEventListener('input', draw);
  draw();
}

// Picture 3: each point shows its note under the photo.
{
  const points = [...document.querySelectorAll('#points button')];
  const show = active => points.forEach(point => {
    const on = point === active;
    point.setAttribute('aria-expanded', on);
    document.getElementById(point.getAttribute('aria-controls')).hidden = !on;
  });
  points.forEach(point => point.addEventListener('click', () => show(point)));
  show(points[0]);
}
