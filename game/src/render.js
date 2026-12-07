import { FIELD, ITEMS, HOTSPOTS, DIALOGUE, COLORS } from './config.js';

// Helper: index-based deterministic pseudo-random hash for rain/stars/textures
function hash(i) {
  let x = Math.sin(i * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

// Helper: text wrapping for dialogue box (at most 2 lines)
function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine ? currentLine + ' ' + words[i] : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length >= maxLines) break;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

// Draw cottage scene background & decor
function drawCottageScene(ctx, world) {
  const time = world.time;

  // Wall
  ctx.fillStyle = COLORS.cottageWall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Large warm radial glow from the hanging lantern at top centre (x: 480, y: 80)
  const glow = ctx.createRadialGradient(480, 80, 10, 480, 80, 500);
  glow.addColorStop(0, 'rgba(242, 165, 65, 0.35)');
  glow.addColorStop(0.5, 'rgba(216, 140, 70, 0.15)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Floor (y: 350 to 540) with plank lines
  ctx.fillStyle = COLORS.cottageFloor;
  ctx.fillRect(0, 350, FIELD.width, FIELD.height - 350);

  ctx.strokeStyle = 'rgba(20, 12, 8, 0.5)';
  ctx.lineWidth = 2;
  for (let y = 370; y < FIELD.height; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  // Plank vertical lines
  for (let x = 0; x < FIELD.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 350);
    ctx.lineTo(x, FIELD.height);
    ctx.stroke();
  }

  // Rug ellipse under centre
  ctx.save();
  ctx.fillStyle = '#2d211a';
  ctx.strokeStyle = '#4a3528';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(480, 440, 140, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Arched window on the right (x ~700-850, y ~120-260)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(700, 120, 150, 150, [75, 75, 0, 0]);
  ctx.clip();

  // Dusk sea gradient
  const seaGrad = ctx.createLinearGradient(700, 120, 700, 270);
  seaGrad.addColorStop(0, COLORS.sea);
  seaGrad.addColorStop(1, COLORS.seaDark);
  ctx.fillStyle = seaGrad;
  ctx.fillRect(700, 120, 150, 150);

  // Low sun glow
  const sunGlow = ctx.createRadialGradient(775, 220, 5, 775, 220, 80);
  sunGlow.addColorStop(0, 'rgba(242, 165, 65, 0.8)');
  sunGlow.addColorStop(0.5, 'rgba(200, 100, 40, 0.3)');
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(700, 120, 150, 150);

  // Distant ships as tiny silhouettes
  ctx.fillStyle = '#05111a';
  // Ship 1
  ctx.beginPath();
  ctx.moveTo(740, 235);
  ctx.lineTo(760, 235);
  ctx.lineTo(755, 240);
  ctx.lineTo(745, 240);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(749, 225, 2, 10);

  // Ship 2
  ctx.beginPath();
  ctx.moveTo(810, 245);
  ctx.lineTo(825, 245);
  ctx.lineTo(822, 249);
  ctx.lineTo(813, 249);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(818, 237, 2, 8);

  ctx.restore();

  // Window frame & windowsill
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(700, 120, 150, 150, [75, 75, 0, 0]);
  ctx.stroke();

  // Windowsill
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(685, 266, 180, 14);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 2;
  ctx.strokeRect(685, 266, 180, 14);

  // Wooden shelf on the left wall holding the oil can (drawn only while !flags.oilTaken)
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(290, 315, 100, 12);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 2;
  ctx.strokeRect(290, 315, 100, 12);

  if (!world.flags.oilTaken) {
    // Oil can shape on shelf (x: 340, y: 300 base)
    ctx.save();
    ctx.translate(332, 275);
    ctx.fillStyle = ITEMS.oilcan.color;
    // Can body
    ctx.beginPath();
    ctx.roundRect(0, 15, 20, 25, 4);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.strokeStyle = ITEMS.oilcan.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 22, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Spout
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 18);
    ctx.lineTo(30, 10);
    ctx.stroke();
    ctx.restore();
  }

  // Sea chest at the hotspot position (wooden, brass bands, slightly open with a glow when flags.chestOpen)
  ctx.save();
  ctx.translate(205, 380);
  ctx.fillStyle = '#4a2f1d';
  ctx.strokeStyle = '#1a100a';
  ctx.lineWidth = 3;
  // Chest box
  ctx.fillRect(-35, -20, 70, 45);
  ctx.strokeRect(-35, -20, 70, 45);

  // Brass bands
  ctx.fillStyle = '#e8c15a';
  ctx.fillRect(-25, -20, 8, 45);
  ctx.fillRect(17, -20, 8, 45);

  if (world.flags.chestOpen) {
    // Open lid angled up
    ctx.fillStyle = '#3a2517';
    ctx.beginPath();
    ctx.moveTo(-35, -20);
    ctx.lineTo(-45, -45);
    ctx.lineTo(35, -45);
    ctx.lineTo(35, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glow
    const chestGlow = ctx.createRadialGradient(0, -20, 2, 0, -20, 30);
    chestGlow.addColorStop(0, 'rgba(255, 212, 121, 0.6)');
    chestGlow.addColorStop(1, 'rgba(255, 212, 121, 0)');
    ctx.fillStyle = chestGlow;
    ctx.fillRect(-30, -35, 60, 20);

    // Flint glint inside if not taken (flint is given upon opening chest)
    if (world.hasItem('flint')) {
      ctx.fillStyle = '#9aa3b2';
      ctx.fillRect(-6, -28, 12, 8);
    }
  } else {
    // Closed lid
    ctx.fillStyle = '#3a2517';
    ctx.fillRect(-37, -30, 74, 12);
    ctx.strokeRect(-37, -30, 74, 12);
    // Keyhole / latch
    ctx.fillStyle = '#e8c15a';
    ctx.fillRect(-4, -22, 8, 8);
  }
  ctx.restore();

  // Fish bucket near the floor right of centre (drawn with fish visible while !flags.fishTaken)
  ctx.save();
  ctx.translate(620, 430);
  ctx.fillStyle = '#5a6b7a';
  ctx.strokeStyle = '#2b353f';
  ctx.lineWidth = 3;
  // Bucket trapezoid
  ctx.beginPath();
  ctx.moveTo(-22, -25);
  ctx.lineTo(22, -25);
  ctx.lineTo(16, 25);
  ctx.lineTo(-16, 25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bucket rim
  ctx.fillStyle = '#7a8b9a';
  ctx.beginPath();
  ctx.ellipse(0, -25, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!world.flags.fishTaken) {
    // Fish visible inside bucket
    ctx.fillStyle = ITEMS.fish.color;
    ctx.beginPath();
    ctx.ellipse(-4, -15, 14, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(6, -20, 12, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Winding stairs as a dark doorway with steps on the far right
  ctx.save();
  ctx.translate(880, 400);
  ctx.fillStyle = '#140c08';
  ctx.fillRect(-35, -60, 70, 100);
  ctx.strokeStyle = '#2d211a';
  ctx.lineWidth = 4;
  ctx.strokeRect(-35, -60, 70, 100);

  // Steps
  ctx.fillStyle = '#3a2f28';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(-25, 10 + i * 10, 50, 6);
  }
  ctx.restore();

  // Hanging lantern swaying slightly with world.time at top centre (x: 480, y: 40)
  ctx.save();
  const sway = Math.sin(time * 2) * 6;
  ctx.translate(480 + sway, 40);
  // Chain
  ctx.strokeStyle = '#1a100a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Lantern fixture
  ctx.fillStyle = '#241a14';
  ctx.fillRect(-15, 0, 30, 8);

  // Glass & flame
  ctx.fillStyle = 'rgba(255, 212, 121, 0.8)';
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(12, 8);
  ctx.lineTo(8, 28);
  ctx.lineTo(-8, 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.arc(0, 20, 5 + Math.sin(time * 10) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Small framed picture of a lighthouse on the wall (x: 120, y: 180)
  ctx.save();
  ctx.translate(120, 180);
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(-20, -25, 40, 50);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 3;
  ctx.strokeRect(-20, -25, 40, 50);

  ctx.fillStyle = '#123a4d';
  ctx.fillRect(-16, -21, 32, 42);

  // Lighthouse drawing
  ctx.fillStyle = '#f5ead6';
  ctx.beginPath();
  ctx.moveTo(-3, 10);
  ctx.lineTo(3, 10);
  ctx.lineTo(2, -8);
  ctx.lineTo(-2, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.arc(0, -11, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cottage enrichment additions:
  // 1. Second small framed picture on the left wall (a tiny ship, e.g. at x: 120, y: 260)
  ctx.save();
  ctx.translate(120, 260);
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(-18, -15, 36, 30);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-18, -15, 36, 30);
  ctx.fillStyle = '#123a4d';
  ctx.fillRect(-15, -12, 30, 24);
  // Tiny ship hull
  ctx.fillStyle = '#f5ead6';
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(8, 4);
  ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-1, -4, 2, 8);
  ctx.restore();

  // 2. Wall shelf on the left with three small jars (e.g. at x: 200, y: 310)
  ctx.save();
  ctx.translate(200, 310);
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(-30, 0, 60, 8);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 2;
  ctx.strokeRect(-30, 0, 60, 8);
  // Three small jars
  for (let j = -20; j <= 20; j += 20) {
    ctx.fillStyle = j === -20 ? '#7a8b9a' : (j === 0 ? '#b88225' : '#5a6b7a');
    ctx.fillRect(j - 5, -14, 10, 14);
    ctx.strokeRect(j - 5, -14, 10, 14);
  }
  ctx.restore();

  // 3. Coiled rope hanging on a peg near the stairs (e.g. at x: 825, y: 320)
  ctx.save();
  ctx.translate(825, 320);
  ctx.fillStyle = '#241a14';
  ctx.fillRect(-3, -8, 6, 8); // peg
  ctx.strokeStyle = '#c4a47c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 8, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 4. Coat peg with a dark coat near the door (e.g. near stairs / door area, say x: 830, y: 160)
  ctx.save();
  ctx.translate(830, 160);
  ctx.fillStyle = '#241a14';
  ctx.fillRect(-3, -6, 6, 6); // peg
  // Dark coat hanging
  ctx.fillStyle = '#2c3540';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, 12);
  ctx.lineTo(-10, 55);
  ctx.lineTo(10, 55);
  ctx.lineTo(14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#181e26';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// Draw lamp scene background & decor
function drawLampScene(ctx, world) {
  const time = world.time;

  // Tall circular room, dark blue-grey walls with riveted panels
  ctx.fillStyle = '#1e2836';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Vertical panel lines and rivets
  ctx.strokeStyle = '#141c26';
  ctx.lineWidth = 3;
  for (let x = 0; x <= FIELD.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FIELD.height);
    ctx.stroke();

    // Rivets along the line
    ctx.fillStyle = '#3a4a5e';
    for (let y = 30; y < FIELD.height; y += 80) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floor
  ctx.fillStyle = '#121820';
  ctx.fillRect(0, 420, FIELD.width, FIELD.height - 420);
  ctx.strokeStyle = '#0a0e14';
  ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 420);
    ctx.lineTo(x, FIELD.height);
    ctx.stroke();
  }

  // Lamp room enrichment additions:
  // 1. Two vertical brass pipes along the left and right wall edges (e.g., at x: 20 and x: FIELD.width - 20)
  ctx.save();
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(20, FIELD.height);
  ctx.moveTo(FIELD.width - 20, 0);
  ctx.lineTo(FIELD.width - 20, FIELD.height);
  ctx.stroke();
  // Pipe brackets
  ctx.fillStyle = '#241a14';
  for (let y = 100; y < FIELD.height; y += 120) {
    ctx.fillRect(14, y - 6, 12, 12);
    ctx.fillRect(FIELD.width - 26, y - 6, 12, 12);
  }
  ctx.restore();

  // 2. Framed wall chart (a small chart of the coast with a dotted route) on the left wall (e.g. at x: 120, y: 160)
  ctx.save();
  ctx.translate(120, 160);
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(-35, -25, 70, 50);
  ctx.strokeStyle = '#241a14';
  ctx.lineWidth = 3;
  ctx.strokeRect(-35, -25, 70, 50);

  ctx.fillStyle = '#e8dcb5'; // parchment color
  ctx.fillRect(-31, -21, 62, 42);

  // Coastline & dotted route
  ctx.strokeStyle = '#2c3540';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-25, 10);
  ctx.lineTo(-10, -5);
  ctx.lineTo(15, -15);
  ctx.lineTo(25, 5);
  ctx.stroke();

  // Dotted route
  ctx.strokeStyle = '#c94a2e';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(-20, 15);
  ctx.lineTo(-5, 0);
  ctx.lineTo(10, -8);
  ctx.lineTo(20, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // The great lamp, redrawn:
  // a stone pedestal, a brass base, a glass lamp house with four panes divided by brass mullions and a small brass roof cap;
  // when flags.lampFilled is true the glass shows warm amber oil (a glowing amber fill in the lower half of the panes);
  // when flags.lampLit is true the lamp blazes: a bright radial glow around it, a sweeping light beam rotating slowly with world.time out through the windows (a long translucent warm wedge), and warm light washing the room.
  // When unlit and unfilled the glass is dark blue-grey.
  ctx.save();
  ctx.translate(480, 270);

  // 1. Stone pedestal (solid stone base)
  ctx.fillStyle = '#3a4452';
  ctx.strokeStyle = '#141c26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-80, 160);
  ctx.lineTo(80, 160);
  ctx.lineTo(55, 70);
  ctx.lineTo(-55, 70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stone block lines
  ctx.strokeStyle = '#242c38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-65, 115);
  ctx.lineTo(65, 115);
  ctx.stroke();

  // 3. Small brass plaque under the lamp pedestal (centered on pedestal front, y ~130)
  ctx.save();
  ctx.translate(0, 130);
  ctx.fillStyle = '#c98a2e';
  ctx.strokeStyle = '#5a3d0e';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-22, -8, 44, 16);
  ctx.strokeRect(-22, -8, 44, 16);
  // Plaque text lines (tiny dark lines)
  ctx.fillStyle = '#241a14';
  ctx.fillRect(-16, -4, 32, 2);
  ctx.fillRect(-12, 1, 24, 2);
  ctx.restore();

  // 2. Brass base
  ctx.fillStyle = '#c98a2e';
  ctx.strokeStyle = '#7a5218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-40, 50, 80, 20, 4);
  ctx.fill();
  ctx.stroke();

  const lampLit = world.flags.lampLit;
  const lampFilled = world.flags.lampFilled;

  if (lampLit) {
    // Blazing lamp: bright radial glow around it, warm light washing room, sweeping light beam
    const wash = ctx.createRadialGradient(0, -30, 20, 0, -30, 500);
    wash.addColorStop(0, 'rgba(255, 245, 200, 0.55)');
    wash.addColorStop(0.5, 'rgba(242, 165, 65, 0.25)');
    wash.addColorStop(1, 'rgba(242, 165, 65, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(-500, -400, 1000, 800);

    // Sweeping light beam rotating slowly with world.time out through the windows (long translucent warm wedge)
    ctx.save();
    ctx.rotate(time * 0.7);
    const beam = ctx.createLinearGradient(0, 0, 0, -700);
    beam.addColorStop(0, 'rgba(255, 255, 220, 0.65)');
    beam.addColorStop(0.3, 'rgba(255, 212, 121, 0.35)');
    beam.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-160, -700);
    ctx.lineTo(160, -700);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Glass lamp house with four panes divided by brass mullions and small brass roof cap
  // Glass panes background:
  if (lampLit) {
    ctx.fillStyle = 'rgba(255, 235, 170, 0.85)';
  } else if (lampFilled) {
    ctx.fillStyle = 'rgba(50, 65, 80, 0.9)'; // glass pane enclosure base
  } else {
    ctx.fillStyle = '#283342'; // dark blue-grey unlit and unfilled
  }
  ctx.beginPath();
  ctx.roundRect(-50, -90, 100, 140, 10);
  ctx.fill();

  // If lampFilled (and not lit), show warm amber oil in the lower half of the panes
  if (lampFilled && !lampLit) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-50, -90, 100, 140, 10);
    ctx.clip();
    ctx.fillStyle = 'rgba(232, 140, 46, 0.85)';
    ctx.fillRect(-50, -20, 100, 70);
    ctx.restore();
  }

  if (lampLit) {
    // Blazing core inside
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -20, 24 + Math.sin(world.flame * 12) * 5, 0, Math.PI * 2);
    ctx.fill();

    const innerGlow = ctx.createRadialGradient(0, -20, 5, 0, -20, 60);
    innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    innerGlow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = innerGlow;
    ctx.beginPath();
    ctx.arc(0, -20, 60, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass mullions (four panes divided by vertical and horizontal mullions)
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(-50, -90, 100, 140);
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(0, 50);
  ctx.moveTo(-50, -20);
  ctx.lineTo(50, -20);
  ctx.stroke();

  // Small brass roof cap
  ctx.fillStyle = '#c98a2e';
  ctx.strokeStyle = '#7a5218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-55, -90);
  ctx.lineTo(55, -90);
  ctx.lineTo(35, -120);
  ctx.lineTo(-35, -120);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Roof cap finial knob
  ctx.beginPath();
  ctx.arc(0, -124, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Logbook on a small desk at the left (x: 180, y: 380)
  ctx.save();
  ctx.translate(180, 380);
  // Desk
  ctx.fillStyle = '#3a2517';
  ctx.fillRect(-35, -10, 70, 40);
  ctx.strokeStyle = '#1a100a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-35, -10, 70, 40);

  // Logbook
  ctx.fillStyle = '#e8c15a';
  ctx.fillRect(-20, -18, 40, 16);
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 1;
  ctx.strokeRect(-20, -18, 40, 16);
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, -2);
  ctx.stroke();
  ctx.restore();

  // Storm window on the right (x: 800, y: 210) showing dark storm clouds, rain streaks, lightning flicker
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(710, 110, 180, 200, 12);
  ctx.clip();

  // Dark storm clouds background
  ctx.fillStyle = '#1c2530';
  ctx.fillRect(710, 110, 180, 200);

  ctx.fillStyle = COLORS.storm;
  ctx.beginPath();
  ctx.arc(760, 150, 50, 0, Math.PI * 2);
  ctx.arc(840, 160, 60, 0, Math.PI * 2);
  ctx.fill();

  // Rain streaks (short diagonal lines, positions deterministic from index and world.time)
  ctx.strokeStyle = 'rgba(180, 200, 220, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 25; i++) {
    const h1 = hash(i * 37.1);
    const h2 = hash(i * 91.3);
    const rx = 710 + ((h1 * 180 + time * 120 + i * 25) % 180);
    const ry = 110 + ((h2 * 200 + time * 400 + i * 40) % 200);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }

  // Lightning flicker far away (alpha by a slow sine of world.time)
  const lightningAlpha = Math.max(0, Math.sin(time * 3) * Math.sin(time * 7.7)) * 0.35;
  if (lightningAlpha > 0.05) {
    ctx.fillStyle = `rgba(245, 234, 214, ${lightningAlpha})`;
    ctx.fillRect(710, 110, 180, 200);
  }

  ctx.restore();

  // Storm window frame
  ctx.strokeStyle = '#2b353f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(710, 110, 180, 200, 12);
  ctx.stroke();
  // Window panes cross
  ctx.beginPath();
  ctx.moveTo(800, 110);
  ctx.lineTo(800, 310);
  ctx.moveTo(710, 210);
  ctx.lineTo(890, 210);
  ctx.stroke();

  // Stairs doorway at the far right (x: 880, y: 430)
  ctx.save();
  ctx.translate(880, 430);
  ctx.fillStyle = '#0a0e14';
  ctx.fillRect(-35, -70, 70, 110);
  ctx.strokeStyle = '#1e2836';
  ctx.lineWidth = 4;
  ctx.strokeRect(-35, -70, 70, 110);

  // Steps going down
  ctx.fillStyle = '#1e2836';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(-25, 10 + i * 10, 50, 6);
  }
  ctx.restore();
}

// Draw player Wren
function drawPlayer(ctx, world) {
  const p = world.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  // Walking bob: y offset = sin(bob) * 2 when walking
  const bobY = p.walking ? Math.sin(p.bob) * 2 : 0;
  ctx.translate(0, bobY);

  // Facing direction (p.facing: 1 or -1)
  ctx.scale(p.facing, 1);

  // Shadow under feet
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs / Boots
  ctx.fillStyle = '#1a100a';
  if (p.walking) {
    const legOffset = Math.sin(p.bob) * 6;
    ctx.fillRect(-8, -10 + legOffset, 5, 12);
    ctx.fillRect(3, -10 - legOffset, 5, 12);
  } else {
    ctx.fillRect(-8, -10, 5, 12);
    ctx.fillRect(3, -10, 5, 12);
  }

  // Yellow oilskin coat (a rounded trapezoid)
  ctx.fillStyle = COLORS.playerCoat;
  ctx.strokeStyle = '#b88225';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -32);
  ctx.lineTo(10, -32);
  ctx.lineTo(14, -8);
  ctx.lineTo(-14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red scarf around neck
  ctx.fillStyle = COLORS.scarf;
  ctx.beginPath();
  ctx.roundRect(-8, -36, 16, 7, 3);
  ctx.fill();
  // Scarf tail
  ctx.beginPath();
  ctx.moveTo(4, -31);
  ctx.lineTo(12, -22);
  ctx.lineTo(8, -20);
  ctx.lineTo(2, -28);
  ctx.closePath();
  ctx.fill();

  // Head & Face
  ctx.fillStyle = '#f5d6b0';
  ctx.beginPath();
  ctx.arc(0, -44, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brown hair
  ctx.fillStyle = COLORS.hair;
  ctx.beginPath();
  ctx.arc(0, -48, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  // Hair bangs
  ctx.fillRect(2, -50, 8, 4);

  // Simple face (dot eye)
  ctx.fillStyle = '#241a14';
  ctx.fillRect(3, -46, 2, 3);

  ctx.restore();

  // When dialogue is open, speaker is Wren, and phase is play, draw a small speech tail near Wren
  if (world.dialogue && world.dialogue.speaker === 'Wren' && world.phase === 'play') {
    ctx.save();
    ctx.fillStyle = COLORS.dialogueBg;
    ctx.strokeStyle = COLORS.dialogueEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(p.x - 40, p.y - 85, 80, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Small speech tail pointing down to Wren
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - 59);
    ctx.lineTo(p.x, p.y - 51);
    ctx.lineTo(p.x + 6, p.y - 59);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Wren', p.x, p.y - 69);
    ctx.restore();
  }
}

// Draw the gull Captain Beak
function drawGull(ctx, world) {
  // Perched on the windowsill at (770, 210) in cottage scene
  ctx.save();
  ctx.translate(770, 210);

  // Idle hop: y offset = -abs(sin(world.gullHop * 2)) * 3
  const hopY = -Math.abs(Math.sin(world.gullHop * 2)) * 3;
  ctx.translate(0, hopY);

  // Body ellipse (white-grey)
  ctx.fillStyle = '#d8e2ec';
  ctx.strokeStyle = '#9aa3b2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(12, -10, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Orange beak
  ctx.fillStyle = '#e88225';
  ctx.beginPath();
  ctx.moveTo(20, -12);
  ctx.lineTo(29, -9);
  ctx.lineTo(20, -6);
  ctx.closePath();
  ctx.fill();

  // One dark eye
  ctx.fillStyle = '#121820';
  ctx.beginPath();
  ctx.arc(15, -12, 2, 0, Math.PI * 2);
  ctx.fill();

  // Tail feathers
  ctx.fillStyle = '#9aa3b2';
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-25, -6);
  ctx.lineTo(-22, 4);
  ctx.closePath();
  ctx.fill();

  // When flags.gullFed, draw a tiny brass key glint near him (he holds it out)
  if (world.flags.gullFed && !world.hasItem('key') && !world.flags.chestOpen) {
    ctx.save();
    ctx.translate(22, -18);
    const glintAlpha = 0.6 + Math.sin(world.time * 8) * 0.4;
    ctx.fillStyle = `rgba(232, 193, 90, ${glintAlpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Dialogue speech tail when speaker is Captain Beak and phase is play
  if (world.dialogue && world.dialogue.speaker === 'Captain Beak' && world.phase === 'play') {
    ctx.save();
    ctx.fillStyle = COLORS.dialogueBg;
    ctx.strokeStyle = COLORS.dialogueEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(730, 100, 100, 26, 6);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(764, 126);
    ctx.lineTo(770, 134);
    ctx.lineTo(776, 126);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.hotspot;
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Captain Beak', 780, 116);
    ctx.restore();
  }
}

// Draw Hotspots
function drawHotspots(ctx, world) {
  const list = HOTSPOTS[world.scene];
  if (!list) return;

  const time = world.time;

  for (const h of list) {
    const isHovered = (world.hovered === h.id);
    const isPending = (world.pending && world.pending.hotspotId === h.id && world.pending.scene === world.scene);

    const baseR = h.id === 'lamp' ? 48 : h.r * 0.55;
    const pulse = Math.sin(time * 4) * 0.2 + 0.8;

    ctx.save();
    ctx.translate(h.x, h.y);

    if (isHovered) {
      ctx.strokeStyle = COLORS.hotspot;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.2, 0, Math.PI * 2);
      ctx.stroke();

      const verbLabel = `${h.verb}: ${h.label}`;
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0d1b2e';
      ctx.strokeText(verbLabel, 0, -baseR - 10);

      ctx.fillStyle = COLORS.text;
      ctx.fillText(verbLabel, 0, -baseR - 10);
    } else {
      const alpha = 0.35 * pulse;
      ctx.strokeStyle = `rgba(255, 212, 121, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = COLORS.hotspot;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (isPending) {
      const bounce = Math.abs(Math.sin(time * 12)) * 6;
      ctx.translate(0, -baseR - 18 - bounce);
      ctx.fillStyle = COLORS.good;
      ctx.strokeStyle = '#0d1b2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

// Draw HUD (top bar & inventory strip)
function drawHUD(ctx, world) {
  // Top bar: translucent COLORS.panel strip 30px tall with a 1px COLORS.panelEdge bottom border
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, FIELD.width, 30);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(FIELD.width, 30);
  ctx.stroke();

  // Left: 'SCORE ' + score in bold 14px
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE  ${world.score}`, 16, 15);

  // Centre: 'PUZZLES ' + solved + '/4'
  ctx.textAlign = 'center';
  ctx.fillText(`PUZZLES  ${world.solved}/4`, FIELD.width / 2, 15);

  // Right: scene name ('THE COTTAGE' or 'THE LAMP ROOM') in 12px dimText
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  const sceneName = world.scene === 'cottage' ? 'THE COTTAGE' : 'THE LAMP ROOM';
  ctx.fillText(sceneName, FIELD.width - 20, 15);
  ctx.restore();

  // Inventory strip: bottom bar 64px tall (y from FIELD.height - 64), COLORS.panel with top edge
  const stripY = FIELD.height - 64;
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, stripY, FIELD.width, 64);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, stripY);
  ctx.lineTo(FIELD.width, stripY);
  ctx.stroke();

  // Label 'INVENTORY' in 10px dimText at the left
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '10px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('INVENTORY', 16, stripY + 6);

  // Slots 56x48 starting at x = 16, gap 8: draw 4 slots always
  const startX = 16;
  const slotW = 56;
  const slotH = 48;
  const slotY = stripY + 12;
  const gap = 8;

  for (let i = 0; i < 4; i++) {
    const sx = startX + i * (slotW + gap);
    const itemKey = world.inventory[i];
    const isSelected = (itemKey && world.selected === itemKey);
    const currentSlotY = isSelected ? slotY - 4 : slotY;

    if (itemKey) {
      ctx.fillStyle = '#1c2836';
      ctx.strokeStyle = isSelected ? COLORS.hotspot : COLORS.panelEdge;
      ctx.lineWidth = isSelected ? 2.5 : 1;
      ctx.beginPath();
      ctx.roundRect(sx, currentSlotY, slotW, slotH, 6);
      ctx.fill();
      ctx.stroke();

      drawItemIcon(ctx, itemKey, sx + slotW / 2, currentSlotY + 20);

      ctx.fillStyle = COLORS.text;
      ctx.font = '9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const itemConfig = ITEMS[itemKey];
      const itemName = itemConfig ? itemConfig.label : itemKey;
      ctx.fillText(itemName, sx + slotW / 2, currentSlotY + slotH - 4);
    } else {
      ctx.strokeStyle = 'rgba(184, 168, 143, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.roundRect(sx, slotY, slotW, slotH, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Hint line at the bottom right of the strip
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '10px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Click a hotspot to walk there · Click an item, then a hotspot, to use it', FIELD.width - 16, FIELD.height - 6);
  ctx.restore();
}

// Draw item icon in inventory slot
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oilcan') {
    ctx.fillStyle = ITEMS.oilcan.color;
    ctx.beginPath();
    ctx.roundRect(-8, -8, 16, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#241a14';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, -8, 16, 18);
    ctx.beginPath();
    ctx.moveTo(8, -5);
    ctx.lineTo(14, -10);
    ctx.stroke();
  } else if (id === 'fish') {
    ctx.fillStyle = ITEMS.fish.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-18, -6);
    ctx.lineTo(-18, 6);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'key') {
    ctx.fillStyle = ITEMS.key.color;
    ctx.beginPath();
    ctx.arc(0, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -2, 4, 12);
    ctx.fillRect(-5, 6, 6, 3);
  } else if (id === 'flint') {
    ctx.fillStyle = ITEMS.flint.color;
    ctx.beginPath();
    ctx.roundRect(-10, -6, 20, 12, 4);
    ctx.fill();
    ctx.fillStyle = COLORS.hotspot;
    ctx.beginPath();
    ctx.arc(6, -8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Draw Dialogue Box (TOP of screen: x 120..840, y 44..134)
function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  if (world.phase === 'won' || world.phase === 'title') return;

  const dlg = world.dialogue;
  const boxX = 120;
  const boxY = 44;
  const boxW = 720;
  const boxH = 90;

  ctx.save();
  ctx.fillStyle = COLORS.dialogueBg;
  ctx.strokeStyle = COLORS.dialogueEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  // Speaker name in bold 14px COLORS.hotspot at top left
  ctx.fillStyle = COLORS.hotspot;
  ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(dlg.speaker, boxX + 24, boxY + 12);

  // Text in 16px COLORS.text wrapped to at most 2 lines
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px "Segoe UI", system-ui, sans-serif';
  const lines = wrapText(ctx, dlg.text, boxW - 48, 2);
  let textY = boxY + 34;
  for (const line of lines) {
    ctx.fillText(line, boxX + 24, textY);
    textY += 22;
  }

  // 'click to continue' in 10px dimText bottom right
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '10px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('click to continue', boxX + boxW - 20, boxY + boxH - 8);

  ctx.restore();
}

// Draw Title Screen
function drawTitleScreen(ctx, world) {
  drawCottageScene(ctx, world);
  drawPlayer(ctx, world);
  if (world.scene === 'cottage') {
    drawGull(ctx, world);
  }

  ctx.save();
  ctx.fillStyle = 'rgba(13, 27, 46, 0.65)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 'THE LANTERN KEEPER' in bold 52px COLORS.text with warm glow
  ctx.save();
  ctx.shadowColor = COLORS.cottageWarm;
  ctx.shadowBlur = 24;
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 52px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('THE LANTERN KEEPER', FIELD.width / 2, FIELD.height / 2 - 70);
  ctx.restore();

  // Subtitle
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Wren Halloway must light the great lamp before the storm night falls.', FIELD.width / 2, FIELD.height / 2 - 15);

  // Controls line
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Click hotspots to walk and act · Talk to the gull · Oil before spark', FIELD.width / 2, FIELD.height / 2 + 25);

  // Pulsing 'CLICK TO BEGIN' (NO "Wren" label under it)
  const pulseAlpha = Math.sin(world.time * 6) * 0.4 + 0.6;
  ctx.fillStyle = `rgba(125, 220, 138, ${pulseAlpha})`;
  ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CLICK TO BEGIN', FIELD.width / 2, FIELD.height / 2 + 80);

  ctx.restore();
}

// Draw Won Screen
function drawWonScreen(ctx, world) {
  drawLampScene(ctx, world);

  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 32, 0.82)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const cx = FIELD.width / 2;
  const cy = FIELD.height / 2;

  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 320, cy - 160, 640, 320, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // DIALOGUE.winTitle in 34px COLORS.good
  ctx.save();
  ctx.shadowColor = COLORS.good;
  ctx.shadowBlur = 16;
  ctx.fillStyle = COLORS.good;
  ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(DIALOGUE.winTitle, cx, cy - 75);
  ctx.restore();

  // DIALOGUE.winLine in 15px COLORS.text
  ctx.fillStyle = COLORS.text;
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(DIALOGUE.winLine, cx, cy - 20);

  // Score
  ctx.fillStyle = COLORS.hotspot;
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Score ${world.score}  ·  Puzzles ${world.solved}/4`, cx, cy + 30);

  // Restart prompt
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Press R to keep the lamp another night', cx, cy + 85);

  ctx.restore();
}

// Export main draw function
export function drawGame(ctx, world) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);

  if (world.phase === 'title') {
    drawTitleScreen(ctx, world);
    return;
  }

  // Draw current scene background & decor
  if (world.scene === 'cottage') {
    drawCottageScene(ctx, world);
  } else if (world.scene === 'lamp') {
    drawLampScene(ctx, world);
  }

  // Draw player Wren
  drawPlayer(ctx, world);

  // Draw Captain Beak gull if in cottage scene
  if (world.scene === 'cottage') {
    drawGull(ctx, world);
  }

  // Draw hotspots
  drawHotspots(ctx, world);

  // Draw HUD
  drawHUD(ctx, world);

  // Draw Dialogue box if set
  drawDialogue(ctx, world);

  // Draw Won screen overlay/panel if in 'won' phase
  if (world.phase === 'won') {
    drawWonScreen(ctx, world);
  }
}
