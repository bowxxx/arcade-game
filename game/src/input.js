// Keyboard and mouse input for Emberwing. Arrow keys / WASD steer the moth,
// Space or a mouse click fires the lantern pulse, Enter / click starts or
// restarts. The canvas position is tracked so mouse steering stays accurate.
export class InputState {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = null;
    this.mouseY = null;
    this.mouseHeld = false;
    this.pulseQueued = false;
    this.startQueued = false;
    this._attach();
  }

  _attach() {
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (event.repeat) return;
      this.keys.add(event.key.toLowerCase());
      if (event.key === ' ' || event.key === 'Spacebar') this.pulseQueued = true;
      if (event.key === 'Enter') this.startQueued = true;
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    this.canvas.addEventListener('pointermove', (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.mouseX = (event.clientX - rect.left) * scaleX;
      this.mouseY = (event.clientY - rect.top) * scaleY;
    });
    this.canvas.addEventListener('pointerdown', (event) => {
      this.mouseHeld = true;
      this.pulseQueued = true;
      this.startQueued = true;
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = (event.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouseY = (event.clientY - rect.top) * (this.canvas.height / rect.height);
    });
    window.addEventListener('pointerup', () => {
      this.mouseHeld = false;
    });
    this.canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  // Steering vector from keys, normalized; (0, 0) when no key is held.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    if (x !== 0 && y !== 0) {
      const length = Math.hypot(x, y);
      x /= length;
      y /= length;
    }
    return { x, y };
  }

  hasKeyboardMove() {
    return this.moveVector().x !== 0 || this.moveVector().y !== 0;
  }

  consumePulse() {
    const queued = this.pulseQueued;
    this.pulseQueued = false;
    return queued;
  }

  consumeStart() {
    const queued = this.startQueued;
    this.startQueued = false;
    return queued;
  }
}
