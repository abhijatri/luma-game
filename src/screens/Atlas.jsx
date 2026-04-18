import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../store/GameContext';
import { getLuma } from '../data/luminae';
import ParticleCanvas from '../components/ParticleCanvas';
import './Atlas.css';

export default function Atlas() {
  const { state, dispatch } = useGame();
  const { worldMood, atlasSignatures, bonded, matrix } = state;
  const [hovered, setHovered] = useState(null);

  const hour = new Date().getHours();
  const timeLabel = hour < 5 ? 'Deep Night' : hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 21 ? 'Evening' : 'Night';

  return (
    <div className="screen atlas-screen">
      {/* Background particle field */}
      <ParticleCanvas style={{ opacity: 0.6 }} />

      {/* World mood tint */}
      <div className="atlas-mood-tint" style={{ background: worldMood.bgTint }} />

      {/* Header */}
      <motion.div
        className="atlas-header glass"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="atlas-header-left">
          <span className="atlas-title">LUMA</span>
          <span className="atlas-subtitle">Emotional Atlas</span>
        </div>
        <div className="atlas-header-right">
          <div className="mood-badge" style={{ '--mood-color': worldMood.color }}>
            <span className="mood-dot" />
            <span>{worldMood.label}</span>
          </div>
          <span className="time-label">{timeLabel}</span>
        </div>
      </motion.div>

      {/* World description */}
      <motion.p
        className="world-desc"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        {worldMood.desc}
      </motion.p>

      {/* Luma signature map */}
      <div className="atlas-map">
        {atlasSignatures.map((sig, i) => {
          const luma = getLuma(sig.lumaId);
          if (!luma) return null;
          const isBonded = bonded.some(b => b.lumaId === luma.id);

          return (
            <motion.button
              key={luma.id}
              className={`luma-signature ${hovered === luma.id ? 'hovered' : ''} ${isBonded ? 'bonded' : ''}`}
              style={{
                left: `${sig.x}%`,
                top:  `${sig.y}%`,
                '--sig-color': luma.glowColor,
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.12, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              onHoverStart={() => setHovered(luma.id)}
              onHoverEnd={() => setHovered(null)}
              onClick={() => dispatch({ type: 'START_ENCOUNTER', lumaId: luma.id })}
            >
              {/* Outer pulse rings */}
              <span className="sig-ring sig-ring-1" />
              <span className="sig-ring sig-ring-2" />

              {/* Core */}
              <span className="sig-core" />

              {/* Rarity indicator */}
              {luma.rarity === 'rare' && <span className="sig-rare-glow" />}

              {/* Tooltip */}
              <AnimatePresence>
                {hovered === luma.id && (
                  <motion.div
                    className="sig-tooltip glass"
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    <span className="sig-tooltip-name">{luma.name}</span>
                    <span className="sig-tooltip-sub">{luma.subtitle}</span>
                    {isBonded && <span className="sig-tooltip-bonded">Bonded ✦</span>}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Stats bar */}
      <motion.div
        className="atlas-stats glass"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="stat-item">
          <span className="stat-val">{bonded.length}</span>
          <span className="stat-label">Bonded</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-val">{matrix.interactions || 0}</span>
          <span className="stat-label">Encounters</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-val" style={{ color: 'var(--accent-vivid)', textTransform: 'capitalize' }}>
            {matrix.archetypeId || '?'}
          </span>
          <span className="stat-label">Archetype</span>
        </div>
      </motion.div>
    </div>
  );
}
