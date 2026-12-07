// Mouse and keyboard state handler for THE LANTERN KEEPER point-and-click adventure game.
export class Input {
  constructor() {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false, inside: false };
    this.pressedSet = new Set();
    this.clickQueue = [];
    this.target = null;
    this.surface = null;
    this.boundHandlers = {};
  }

  attach(target, surface) {
    this.detach();
    this.target = target;
    this.surface = surface;

    const onKeyDown = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'KeyE'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      if (!e.repeat) {
        this.pressedSet.add(e.code);
      }
    };

    const onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    const onBlur = () => {
      this.keys.clear();
      this.mouse.down = false;
    };

    const getMouseCoords = (e) => {
      if (!this.surface) return { x: 0, y: 0 };
      if (e.offsetX !== undefined && e.offsetY !== undefined) {
        return { x: e.offsetX, y: e.offsetY };
      }
      const rect = this.surface.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const onMouseMove = (e) => {
      const coords = getMouseCoords(e);
      this.mouse.x = coords.x;
      this.mouse.y = coords.y;
      this.mouse.inside = true;
    };

    const onMouseLeave = () => {
      this.mouse.inside = false;
    };

    const onMouseDown = (e) => {
      this.mouse.down = true;
      this.pressedSet.add('Mouse0');
    };

    const onMouseUp = (e) => {
      this.mouse.down = false;
    };

    const onClick = (e) => {
      const coords = getMouseCoords(e);
      this.clickQueue.push(coords);
    };

    target.addEventListener('keydown', onKeyDown);
    target.addEventListener('keyup', onKeyUp);
    target.addEventListener('blur', onBlur);

    if (surface) {
      surface.addEventListener('mousemove', onMouseMove);
      surface.addEventListener('mouseleave', onMouseLeave);
      surface.addEventListener('mousedown', onMouseDown);
      surface.addEventListener('mouseup', onMouseUp);
      surface.addEventListener('click', onClick);
    }

    this.boundHandlers = {
      target,
      surface,
      onKeyDown,
      onKeyUp,
      onBlur,
      onMouseMove,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      onClick
    };
  }

  detach() {
    if (!this.boundHandlers.target) return;
    const {
      target,
      surface,
      onKeyDown,
      onKeyUp,
      onBlur,
      onMouseMove,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      onClick
    } = this.boundHandlers;

    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('blur', onBlur);

    if (surface) {
      surface.removeEventListener('mousemove', onMouseMove);
      surface.removeEventListener('mouseleave', onMouseLeave);
      surface.removeEventListener('mousedown', onMouseDown);
      surface.removeEventListener('mouseup', onMouseUp);
      surface.removeEventListener('click', onClick);
    }

    this.boundHandlers = {};
    this.target = null;
    this.surface = null;
  }

  pressed(code) {
    return this.pressedSet.has(code);
  }

  anyPressed() {
    return this.pressedSet.size > 0;
  }

  takeClicks() {
    const clicks = this.clickQueue;
    this.clickQueue = [];
    return clicks;
  }

  endFrame() {
    this.pressedSet.clear();
  }
}
