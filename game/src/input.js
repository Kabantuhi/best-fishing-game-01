// Input: mouse + keyboard translated into game intents. Buttons are
// hit-tested by main against the rects the renderer registered.

export function attachInput(canvas, handlers) {
  function pos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const p = pos(ev);
    handlers.onPress(p.x, p.y);
  });
  window.addEventListener('pointerup', () => handlers.onRelease());
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space') ev.preventDefault();
    if (!ev.repeat) handlers.onKey(ev.code, true);
  });
  window.addEventListener('keyup', (ev) => handlers.onKey(ev.code, false));
}
