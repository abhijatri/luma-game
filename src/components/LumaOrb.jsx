import { useEffect, useRef } from 'react';
import { createParticleSystem, stepParticles, renderParticles } from '../systems/particles';

export default function LumaOrb({ luma, emotionalState = 1, reacting = false, style }) {
  const canvasRef = useRef(null);
  const sysRef    = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !luma) return;
    const ctx = canvas.getContext('2d');

    const setup = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width  = w * window.devicePixelRatio;
      canvas.height = h * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      sysRef.current = createParticleSystem({
        count: luma.particleCount,
        width: w, height: h,
        seed: luma.particleSeed,
        colors: luma.colors,
        behavior: luma.behavior,
        centerX: w / 2,
        centerY: h / 2,
      });
    };
    setup();

    const ro = new ResizeObserver(setup);
    ro.observe(canvas);

    let last = performance.now();
    const tick = (now) => {
      const dt = now - last; last = now;
      const sys = sysRef.current;
      if (!sys) { rafRef.current = requestAnimationFrame(tick); return; }

      sys.emotionalState = emotionalState;
      if (reacting) sys.reactionTimer = Math.max(sys.reactionTimer, 60);

      stepParticles(sys, dt);
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      // Soft glow bg
      const grad = ctx.createRadialGradient(
        canvas.offsetWidth / 2, canvas.offsetHeight / 2, 0,
        canvas.offsetWidth / 2, canvas.offsetHeight / 2, canvas.offsetWidth * 0.45,
      );
      grad.addColorStop(0,   luma.glowColor + '18');
      grad.addColorStop(0.5, luma.glowColor + '08');
      grad.addColorStop(1,   'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      renderParticles(ctx, sys, 1);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); };
  }, [luma?.id]);

  // Update emotional state without rebuilding
  useEffect(() => {
    if (sysRef.current) sysRef.current.emotionalState = emotionalState;
  }, [emotionalState]);

  useEffect(() => {
    if (sysRef.current && reacting) sysRef.current.reactionTimer = 80;
  }, [reacting]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block', ...style }}
    />
  );
}
