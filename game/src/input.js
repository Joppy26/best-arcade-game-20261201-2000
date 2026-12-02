// Keyboard and mouse input for EMBERFALL.
// The game polls this object once per frame, so a key held down moves
// the cannon the same frame it is read — no event lag, no key repeat.

export class InputTracker {
  constructor(canvas) {
    this.heldKeys = new Set();
    this.pressedKeys = new Set();
    this.mouseX = null;
    this.mouseDown = false;
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressedKeys.add(event.code);
      this.heldKeys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.heldKeys.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.heldKeys.clear();
      this.mouseDown = false;
    });

    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    });
    canvas.addEventListener('mousedown', (event) => {
      event.preventDefault();
      this.mouseDown = true;
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  }

  // True while the cannon should slide left this frame.
  moveLeft() {
    return this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA');
  }

  // True while the cannon should slide right this frame.
  moveRight() {
    return this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD');
  }

  // True while the cannon should be firing this frame.
  firing() {
    return this.heldKeys.has('Space') || this.mouseDown;
  }

  // Edge-triggered: true once for the frame the key went down, then spent.
  consumePressed(code) {
    if (!this.pressedKeys.has(code)) return false;
    this.pressedKeys.delete(code);
    return true;
  }

  // The mouse steers the cannon only while it has actually moved.
  mouseSteerX() {
    return this.mouseX;
  }

  // Called at the end of each frame so pressed keys do not linger.
  endFrame() {
    this.pressedKeys.clear();
  }
}
