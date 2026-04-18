// Lightweight pseudo-Perlin noise (no external dep needed)
function hash(n) {
  let x = Math.sin(n) * 43758.5453123;
  return x - Math.floor(x);
}

function noise2d(x, y, seed = 0) {
  const X = Math.floor(x), Y = Math.floor(y);
  const fx = x - X, fy = y - Y;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const n00 = hash(X     + Y * 57     + seed * 131);
  const n10 = hash(X + 1 + Y * 57     + seed * 131);
  const n01 = hash(X     + (Y+1) * 57 + seed * 131);
  const n11 = hash(X + 1 + (Y+1) * 57 + seed * 131);
  return n00 + ux * (n10 - n00) + uy * (n01 - n00) + ux * uy * (n00 - n10 - n01 + n11);
}

export function createParticleSystem(config) {
  const {
    count = 400,
    width,
    height,
    seed = 1,
    colors,
    behavior = 'SPIRAL',
    centerX,
    centerY,
  } = config;

  const cx = centerX ?? width / 2;
  const cy = centerY ?? height / 2;

  const particles = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + hash(i + seed) * Math.PI;
    const r = 20 + hash(i * 3 + seed) * 90;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      vx: 0,
      vy: 0,
      life: hash(i * 7 + seed),
      size: 1 + hash(i * 11 + seed) * 2.5,
      colorIdx: i % colors.length,
      phase: hash(i * 13 + seed) * Math.PI * 2,
      orbitR: 15 + hash(i * 17 + seed) * 80,
      orbitSpeed: (0.3 + hash(i * 19 + seed) * 0.7) * (hash(i * 23) > 0.5 ? 1 : -1),
    };
  });

  return { particles, seed, colors, behavior, cx, cy, t: 0, emotionalState: 1.0, reactionTimer: 0 };
}

export function stepParticles(sys, dt) {
  const { particles, seed, behavior, cx, cy } = sys;
  const t = sys.t + dt * 0.001;
  sys.t = t;

  const react = Math.max(0, sys.reactionTimer - dt * 0.002);
  sys.reactionTimer = react;
  const emotion = sys.emotionalState;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const orbitAngle = p.phase + t * p.orbitSpeed * (0.5 + emotion * 0.5);
    const flowAngle  = noise2d(p.x * 0.008, p.y * 0.008, seed) * Math.PI * 4;

    let targetX, targetY;

    if (behavior === 'SPIRAL') {
      const spiralAngle = orbitAngle + react * 3;
      targetX = cx + Math.cos(spiralAngle) * p.orbitR * (1 + react * 0.4);
      targetY = cy + Math.sin(spiralAngle) * p.orbitR * (1 + react * 0.4);
    } else if (behavior === 'WAVE') {
      targetX = cx + Math.cos(orbitAngle) * p.orbitR;
      targetY = cy + Math.sin(orbitAngle * 0.7 + t * 0.5) * p.orbitR * 0.6;
    } else if (behavior === 'BURST') {
      const burstR = p.orbitR * (1 + Math.sin(t * 1.2 + p.phase) * 0.4);
      targetX = cx + Math.cos(orbitAngle) * burstR;
      targetY = cy + Math.sin(orbitAngle) * burstR;
    } else if (behavior === 'FRACTAL') {
      const fracAngle = orbitAngle + Math.sin(t * 2 + i * 0.1) * 0.8;
      targetX = cx + Math.cos(fracAngle) * p.orbitR * (1 + 0.3 * Math.sin(t + p.phase));
      targetY = cy + Math.sin(fracAngle) * p.orbitR * (1 + 0.3 * Math.cos(t * 1.3 + p.phase));
    } else { // DRIFT
      targetX = cx + Math.cos(orbitAngle + flowAngle * 0.3) * p.orbitR;
      targetY = cy + Math.sin(orbitAngle + flowAngle * 0.3) * p.orbitR;
    }

    // Soft spring toward target
    const spring = 0.04 + emotion * 0.03;
    p.vx += (targetX - p.x) * spring;
    p.vy += (targetY - p.y) * spring;
    p.vx *= 0.88;
    p.vy *= 0.88;
    p.x += p.vx;
    p.y += p.vy;

    // Life cycle for opacity variation
    p.life = 0.4 + 0.6 * Math.sin(t * (0.4 + p.phase * 0.1) + p.phase);
  }
}

export function renderParticles(ctx, sys, alpha = 1) {
  const { particles, colors } = sys;

  ctx.save();
  ctx.globalAlpha = alpha;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const a = Math.max(0, Math.min(1, p.life * alpha));
    const color = colors[p.colorIdx];

    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = p.size * 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Background drift field for Atlas screen
export function createDriftField(width, height) {
  const count = 120;
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    size: 0.5 + Math.random() * 1.5,
    opacity: 0.05 + Math.random() * 0.15,
    color: ['#7AB8E8', '#C87AE8', '#7AE8A8', '#E8C87A'][Math.floor(Math.random() * 4)],
    phase: Math.random() * Math.PI * 2,
  }));
}

export function stepDriftField(particles, width, height, t) {
  for (const p of particles) {
    p.x += p.vx + Math.sin(t * 0.0005 + p.phase) * 0.2;
    p.y += p.vy + Math.cos(t * 0.0004 + p.phase) * 0.2;
    if (p.x < -10)     p.x = width + 10;
    if (p.x > width + 10) p.x = -10;
    if (p.y < -10)     p.y = height + 10;
    if (p.y > height + 10) p.y = -10;
  }
}

export function renderDriftField(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.size * 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
