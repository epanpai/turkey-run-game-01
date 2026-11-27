// Keyboard + mouse input, edge-triggered per frame: presses accumulate between
// frames and are read-and-cleared exactly once per frame by consume(), so a
// keypress is never lost and never fires twice (a lesson from an earlier
// entry, where clearing at the top of the frame dropped presses).
const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR', 'Enter'],
  mute: ['KeyM'],
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, down: false };

  function onKeyDown(event) {
    if (KEYS.jump.includes(event.code) || KEYS.duck.includes(event.code) || event.code === 'Space') {
      event.preventDefault();
    }
    if (!event.repeat) {
      held.add(event.code);
      pressed.add(event.code);
    }
  }
  function onKeyUp(event) { held.delete(event.code); }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  }
  function onMouseDown(event) {
    onMouseMove(event);
    mouse.down = true;
    mouse.clicked = true;
  }
  function onMouseUp() { mouse.down = false; }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  function matches(codes) { return codes.some((c) => pressed.has(c)); }

  return {
    mouse,
    isJumpHeld() { return KEYS.jump.some((c) => held.has(c)); },
    isDuckHeld() { return KEYS.duck.some((c) => held.has(c)); },
    /**
     * Read the presses accumulated since the last call and clear them.
     * Call exactly once per frame, at the top, before the world steps.
     */
    consume() {
      const out = {
        jump: matches(KEYS.jump),
        duck: matches(KEYS.duck),
        pause: matches(KEYS.pause),
        restart: matches(KEYS.restart),
        mute: matches(KEYS.mute),
        click: mouse.clicked,
      };
      pressed.clear();
      mouse.clicked = false;
      return out;
    },
  };
}
