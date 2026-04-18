import { useEffect, useRef } from 'react';
import { createDriftField, stepDriftField, renderDriftField } from '../systems/particles';

export default function ParticleCanvas({ style }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      stateRef.current = {
        field: createDriftField(canvas.offsetWidth, canvas.offsetHeight),
        t: 0,
      };
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    const tick = (now) => {
      const dt = now - last; last = now;
      const s = stateRef.current;
      if (!s) { rafRef.current = requestAnimationFrame(tick); return; }

      s.t += dt;
      stepDriftField(s.field, canvas.offsetWidth, canvas.offsetHeight, s.t);

      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      renderDriftField(ctx, s.field);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }}
    />
  );
}
