import { FIELD, STEP, WALK_SPEED, ARRIVE_DIST, PLAYER, ITEMS, SCORE, SCENES, HOTSPOTS, DIALOGUE, COLORS } from './config.js';
import { Rng } from './random.js';

export class World {
  constructor(seed) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.phase = 'title';
    this.time = 0;
    this.playTime = 0;
    this.scene = 'cottage';
    this.player = {
      x: PLAYER.startX,
      y: PLAYER.startY,
      tx: PLAYER.startX,
      ty: PLAYER.startY,
      walking: false,
      facing: 1,
      bob: 0
    };
    this.inventory = [];
    this.selected = null;
    this.flags = {
      gullMet: false,
      gullFed: false,
      chestOpen: false,
      lampFilled: false,
      lampLit: false,
      fishTaken: false,
      oilTaken: false
    };
    this.score = 0;
    this.solved = 0;
    this.dialogue = null;
    this.pending = null;
    this.hovered = null;
    this.events = [];
    this.log = [];
    this.rng = new Rng(this.seed);
    this.gullHop = 0;
    this.flame = 0;
    this.stepTimer = 0;
    this.dialogue = { speaker: 'Wren', text: DIALOGUE.intro };
  }

  addLog(text) {
    this.log.push({ text });
    if (this.log.length > 5) {
      this.log.shift();
    }
  }

  start() {
    if (this.phase === 'title') {
      this.phase = 'play';
      this.dialogue = { speaker: 'Wren', text: DIALOGUE.intro };
    }
  }

  say(speaker, text) {
    this.dialogue = { speaker, text };
    this.addLog(`${speaker}: ${text}`);
  }

  closeDialogue() {
    this.dialogue = null;
  }

  hotspotAt(x, y) {
    const list = HOTSPOTS[this.scene];
    if (!list) return null;
    for (const h of list) {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) {
        return h;
      }
    }
    return null;
  }

  hotspotById(id) {
    const list = HOTSPOTS[this.scene];
    if (!list) return null;
    for (const h of list) {
      if (h.id === id) return h;
    }
    return null;
  }

  hasItem(id) {
    return this.inventory.includes(id);
  }

  giveItem(id) {
    if (!this.inventory.includes(id)) {
      this.inventory.push(id);
      return true;
    }
    return false;
  }

  takeItem(id) {
    const idx = this.inventory.indexOf(id);
    if (idx !== -1) {
      this.inventory.splice(idx, 1);
      if (this.selected === id) {
        this.selected = null;
      }
    }
  }

  selectItem(id) {
    if (this.inventory.includes(id)) {
      if (this.selected === id) {
        this.selected = null;
      } else {
        this.selected = id;
      }
    }
    return this.selected;
  }

  clickAt(x, y) {
    if (this.phase !== 'play') return;
    if (this.dialogue) {
      this.closeDialogue();
      return;
    }

    // Inventory strip check: y >= FIELD.height - 64 (540 - 64 = 476)
    if (y >= FIELD.height - 64) {
      // Slots are 56px wide starting at x = 16, gap 8
      const startX = 16;
      const slotWidth = 56;
      const slotGap = 8;
      const totalSlotWidth = slotWidth + slotGap;
      if (x >= startX) {
        const idx = Math.floor((x - startX) / totalSlotWidth);
        const rem = (x - startX) % totalSlotWidth;
        if (rem < slotWidth && idx >= 0 && idx < this.inventory.length) {
          this.selectItem(this.inventory[idx]);
          this.events.push('click');
          return;
        }
      }
      return;
    }

    const h = this.hotspotAt(x, y);
    if (h) {
      this.pending = { hotspotId: h.id, scene: this.scene };
      // walk point: hotspot.x, hotspot.y + hotspot.r * 0.4, clamped into floor y in [300, 500]
      const targetY = Math.max(300, Math.min(500, h.y + h.r * 0.4));
      this.player.tx = h.x;
      this.player.ty = targetY;
    } else {
      this.pending = null;
      this.player.tx = x;
      this.player.ty = Math.max(300, Math.min(500, y));
    }
    this.events.push('click');
  }

  useSelectedOn(hotspot) {
    const id = hotspot.id;
    const sel = this.selected;

    if (id === 'gull' && sel === 'fish') {
      this.takeItem('fish');
      this.flags.gullFed = true;
      this.giveItem('key');
      this.score += SCORE.fish + SCORE.key;
      this.solved += 1;
      this.say('Captain Beak', DIALOGUE.gullFed);
      this.events.push('talk');
      this.events.push('pickup');
      return true;
    }

    if (id === 'chest' && sel === 'key') {
      this.flags.chestOpen = true;
      this.takeItem('key');
      this.giveItem('flint');
      this.score += SCORE.flint;
      this.solved += 1;
      this.say('Wren', DIALOGUE.chestOpen);
      this.events.push('unlock');
      this.events.push('pickup');
      return true;
    }

    if (id === 'lamp' && sel === 'oilcan') {
      if (!this.flags.lampFilled) {
        this.takeItem('oilcan');
        this.flags.lampFilled = true;
        this.score += SCORE.fill;
        this.solved += 1;
        this.say('Wren', DIALOGUE.lampFilled);
        this.events.push('pour');
        return true;
      } else {
        // Fall through to plain lamp action
        this.arrive(hotspot);
        return false;
      }
    }

    if (id === 'lamp' && sel === 'flint') {
      if (this.flags.lampFilled && !this.flags.lampLit) {
        this.takeItem('flint');
        this.flags.lampLit = true;
        this.score += SCORE.light;
        this.solved += 1;
        this.phase = 'won';
        this.say('Wren', DIALOGUE.lampLit);
        this.events.push('strike');
        this.events.push('win');
        return true;
      } else if (!this.flags.lampFilled) {
        this.say('Wren', DIALOGUE.needOil);
        this.events.push('click');
        return false;
      } else {
        this.say('Wren', DIALOGUE.lampLit);
        return false;
      }
    }

    // Any other selected item on any other hotspot
    this.say('Wren', DIALOGUE.lampWrong);
    this.events.push('click');
    return false;
  }

  arrive(hotspot) {
    const id = hotspot.id;

    if (id === 'chest') {
      if (this.flags.chestOpen) {
        this.say('Wren', DIALOGUE.chestEmpty);
      } else if (this.hasItem('key')) {
        this.selected = 'key';
        this.useSelectedOn(hotspot);
      } else {
        this.say('Wren', DIALOGUE.chestLocked);
        this.events.push('click');
      }
    } else if (id === 'gull') {
      if (this.flags.gullFed) {
        this.say('Captain Beak', DIALOGUE.gullAfter);
      } else if (this.hasItem('fish')) {
        // delegate to useSelectedOn as if fish were selected (keeping selection as was)
        const prevSel = this.selected;
        this.selected = 'fish';
        this.useSelectedOn(hotspot);
        this.selected = prevSel;
      } else {
        const wasMet = this.flags.gullMet;
        this.flags.gullMet = true;
        this.say('Captain Beak', wasMet ? DIALOGUE.gullHungry : DIALOGUE.gullFirst);
        this.events.push('talk');
      }
    } else if (id === 'fishbucket') {
      if (this.flags.fishTaken) {
        this.say('Wren', DIALOGUE.fishGone);
      } else {
        this.flags.fishTaken = true;
        this.giveItem('fish');
        this.say('Wren', DIALOGUE.fishTaken);
        this.events.push('pickup');
      }
    } else if (id === 'oilcan') {
      if (this.flags.oilTaken) {
        this.say('Wren', DIALOGUE.oilGone);
      } else {
        this.flags.oilTaken = true;
        this.giveItem('oilcan');
        this.say('Wren', DIALOGUE.oilTaken);
        this.events.push('pickup');
      }
    } else if (id === 'stairs') {
      this.say('Wren', DIALOGUE.stairsUp);
      this.switchScene('lamp');
      this.events.push('click');
    } else if (id === 'stairsDown') {
      this.say('Wren', DIALOGUE.stairsDown);
      this.switchScene('cottage');
      this.events.push('click');
    } else if (id === 'lamp') {
      if (this.flags.lampLit) {
        this.say('Wren', DIALOGUE.lampLit);
      } else if (this.flags.lampFilled) {
        if (this.hasItem('flint')) {
          const prevSel = this.selected;
          this.selected = 'flint';
          this.useSelectedOn(hotspot);
          this.selected = prevSel;
        } else {
          this.say('Wren', DIALOGUE.needFlint);
        }
      } else {
        this.say('Wren', DIALOGUE.lampEmpty);
      }
    } else if (id === 'logbook') {
      this.say('Wren', DIALOGUE.logbook);
      this.events.push('talk');
    } else if (id === 'window') {
      this.say('Wren', DIALOGUE.windowLook);
      this.events.push('talk');
    }
  }

  switchScene(name) {
    this.scene = name;
    this.player.x = 880;
    this.player.y = 430;
    this.player.tx = 880;
    this.player.ty = 430;
    this.player.walking = false;
    this.pending = null;
    this.selected = null;
  }

  update(dt, input) {
    this.time += dt;
    this.gullHop += dt;
    if (this.flags.lampLit) {
      this.flame += dt;
    }

    if (this.phase === 'title' || this.phase === 'won') {
      return;
    }

    // Play phase update
    this.playTime += dt;

    if (input && input.clicks) {
      for (const c of input.clicks) {
        this.clickAt(c.x, c.y);
      }
    }

    if (input && input.pressed) {
      if (input.pressed.has('Escape') && this.dialogue) {
        this.closeDialogue();
      }
      if (input.pressed.has('Tab')) {
        const list = HOTSPOTS[this.scene];
        if (list && list.length > 0) {
          const idx = list.findIndex(h => h.id === this.hovered);
          if (idx !== -1) {
            const nextIdx = (idx + 1) % list.length;
            this.hovered = list[nextIdx].id;
          } else {
            this.hovered = list[0].id;
          }
        }
      }
      for (let i = 1; i <= 4; i++) {
        if (input.pressed.has(`Digit${i}`)) {
          const idx = i - 1;
          if (idx < this.inventory.length) {
            this.selectItem(this.inventory[idx]);
          }
        }
      }
      if (input.pressed.has('KeyE') && this.hovered) {
        const h = this.hotspotById(this.hovered);
        if (h) {
          this.pending = { hotspotId: h.id, scene: this.scene };
          const targetY = Math.max(300, Math.min(500, h.y + h.r * 0.4));
          this.player.tx = h.x;
          this.player.ty = targetY;
        }
      }
    }

    // Hover
    if (input && input.mouse) {
      if (this.dialogue) {
        this.hovered = null;
      } else if (input.mouse.inside) {
        const h = this.hotspotAt(input.mouse.x, input.mouse.y);
        this.hovered = h ? h.id : null;
      } else {
        this.hovered = null;
      }
    }

    // Walking
    const dx = this.player.tx - this.player.x;
    const dy = this.player.ty - this.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > ARRIVE_DIST) {
      const step = WALK_SPEED * dt;
      this.player.x += (dx / dist) * step;
      this.player.y += (dy / dist) * step;
      this.player.walking = true;
      if (dx !== 0) {
        this.player.facing = dx > 0 ? 1 : -1;
      }
      this.player.bob += dt * 10;
      this.stepTimer += dt;
      if (this.stepTimer >= 0.28) {
        this.stepTimer = 0;
        this.events.push('step');
      }
    } else {
      if (this.player.walking) {
        this.player.x = this.player.tx;
        this.player.y = this.player.ty;
        this.player.walking = false;
        this.stepTimer = 0;
      }

      if (this.pending) {
        const pend = this.pending;
        this.pending = null;
        if (pend.scene === this.scene) {
          const h = this.hotspotById(pend.hotspotId);
          if (h) {
            let handled = false;
            if (this.selected) {
              handled = this.useSelectedOn(h);
            }
            if (!handled && !this.selected) {
              this.arrive(h);
            }
          }
        }
      }
    }
  }
}
