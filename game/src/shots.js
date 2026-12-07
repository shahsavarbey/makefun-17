import { STEP, FIELD } from './config.js';

export function stageShot(name, world) {
  world.reset();

  function idleInput() {
    return {
      mouse: { x: 0, y: 0, inside: false },
      clicks: [],
      pressed: { has: () => false },
      keys: new Set()
    };
  }

  function stepTo(world, tx, ty, maxSeconds) {
    const maxSteps = Math.ceil(maxSeconds / STEP);
    for (let i = 0; i < maxSteps; i++) {
      // Steer player directly toward (tx, ty) each step
      world.player.tx = tx;
      world.player.ty = ty;
      world.update(STEP, idleInput());
      
      const dx = world.player.x - tx;
      const dy = world.player.y - ty;
      if (dx * dx + dy * dy <= 12 * 12) {
        break;
      }
    }
  }

  function doClick(world, x, y) {
    if (world.dialogue) {
      world.closeDialogue();
    }
    world.clickAt(x, y);
    // Find matching hotspot or default target
    const h = world.hotspotAt(x, y);
    if (h) {
      const walkX = h.x;
      const walkY = Math.max(300, Math.min(500, h.y + h.r * 0.4));
      stepTo(world, walkX, walkY, 8);
    } else {
      stepTo(world, x, Math.max(300, Math.min(500, y)), 8);
    }
    // Run 30 idle steps so dialogue/action settles
    for (let i = 0; i < 30; i++) {
      world.update(STEP, idleInput());
    }
  }

  function centre(id) {
    const h = world.hotspotById(id);
    if (!h) return [0, 0];
    return [h.x, h.y];
  }

  if (name === 'title') {
    // leave phase 'title', advance 30 idle steps
    for (let i = 0; i < 30; i++) {
      world.update(STEP, idleInput());
    }
    return;
  }

  if (name === 'cottage') {
    world.start();
    world.closeDialogue();
    
    // doClick on fishbucket centre
    const fb = centre('fishbucket');
    doClick(world, fb[0], fb[1]);

    // doClick on oilcan centre
    const oc = centre('oilcan');
    doClick(world, oc[0], oc[1]);

    // doClick on gull centre (opens gull's first dialogue)
    const gc = centre('gull');
    doClick(world, gc[0], gc[1]);

    // run 10 idle steps
    for (let i = 0; i < 10; i++) {
      world.update(STEP, idleInput());
    }
    return;
  }

  if (name === 'lamp') {
    world.start();
    world.closeDialogue();

    // doClick fishbucket
    const fb = centre('fishbucket');
    doClick(world, fb[0], fb[1]);

    // doClick oilcan
    const oc = centre('oilcan');
    doClick(world, oc[0], oc[1]);

    // doClick gull (fed: gives key)
    const gc = centre('gull');
    doClick(world, gc[0], gc[1]);

    // doClick chest (opens with key, gives flint)
    const cc = centre('chest');
    doClick(world, cc[0], cc[1]);

    // doClick stairs (climb to lamp room)
    const sc = centre('stairs');
    doClick(world, sc[0], sc[1]);

    // select oilcan and doClick on lamp centre
    world.selectItem('oilcan');
    const lc = centre('lamp');
    doClick(world, lc[0], lc[1]);

    // run 10 idle steps
    for (let i = 0; i < 10; i++) {
      world.update(STEP, idleInput());
    }
    return;
  }

  if (name === 'lit') {
    // like 'lamp' up to filling lamp
    world.start();
    world.closeDialogue();

    const fb = centre('fishbucket');
    doClick(world, fb[0], fb[1]);

    const oc = centre('oilcan');
    doClick(world, oc[0], oc[1]);

    const gc = centre('gull');
    doClick(world, gc[0], gc[1]);

    const cc = centre('chest');
    doClick(world, cc[0], cc[1]);

    const sc = centre('stairs');
    doClick(world, sc[0], sc[1]);

    world.selectItem('oilcan');
    const lc = centre('lamp');
    doClick(world, lc[0], lc[1]);

    // select flint and doClick on lamp centre (lights it, phase becomes 'won')
    world.selectItem('flint');
    doClick(world, lc[0], lc[1]);

    // run 30 idle steps so beam and glow settle
    for (let i = 0; i < 30; i++) {
      world.update(STEP, idleInput());
    }
    return;
  }
}
