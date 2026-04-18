import { motion } from 'framer-motion';
import { useGame } from '../store/GameContext';
import { getArchetype } from '../systems/personalityMatrix';
import './Profile.css';

const VARIANTS = [
  { id: 'drift',      label: 'World Drift',  icon: '◈', desc: 'Explore. Discover. Wander.' },
  { id: 'zen',        label: 'Zen Mode',      icon: '◌', desc: 'Breathe. Bond. Be still.' },
  { id: 'duel',       label: 'Mind Duel',     icon: '⟡', desc: 'Predict. Outfeel. Win.' },
  { id: 'story',      label: 'Story Realm',   icon: '◉', desc: 'Lore. Choices. Memory.' },
  { id: 'wildcard',   label: 'Wildcard',      icon: '✕', desc: 'Rules shift weekly.' },
];

const DIM_LABELS = {
  patience:  'Patience',
  boldness:  'Boldness',
  curiosity: 'Curiosity',
  stillness: 'Stillness',
  intensity: 'Intensity',
  rhythm:    'Rhythm',
};

export default function Profile() {
  const { state, dispatch } = useGame();
  const { matrix, variant } = state;

  const archetype  = getArchetype(matrix.archetypeId);
  const hasArchetype = matrix.interactions >= 5;

  const dims = Object.entries(DIM_LABELS).map(([key, label]) => ({
    key, label,
    value: matrix[key] ?? 0.5,
  }));

  return (
    <div className="screen profile-screen">
      <motion.div
        className="profile-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="profile-title">Resonance Self</h1>
        <p className="profile-subtitle">Your behavioral fingerprint shapes your world.</p>
      </motion.div>

      {/* Archetype card */}
      <motion.div
        className="archetype-card glass"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {hasArchetype ? (
          <>
            <span className="archetype-label">Your Archetype</span>
            <span className="archetype-name">{archetype.label}</span>
            <p className="archetype-desc">{archetype.desc}</p>
          </>
        ) : (
          <>
            <span className="archetype-label">Archetype</span>
            <span className="archetype-name" style={{ color: 'var(--text-3)' }}>Unknown</span>
            <p className="archetype-desc" style={{ color: 'var(--text-3)' }}>
              Encounter {5 - (matrix.interactions || 0)} more Luminae to reveal your archetype.
            </p>
          </>
        )}
        <div className="archetype-interactions">
          <span>{matrix.interactions || 0}</span>
          <span className="ai-label">encounters</span>
          <span style={{ color: 'var(--border)', margin: '0 4px' }}>·</span>
          <span>{matrix.bonds || 0}</span>
          <span className="ai-label">bonds</span>
        </div>
      </motion.div>

      {/* Personality matrix bars */}
      <motion.div
        className="matrix-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="section-title">Personality Matrix</h2>
        <div className="matrix-bars">
          {dims.map((d, i) => (
            <motion.div
              key={d.key}
              className="matrix-row"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + i * 0.04 }}
            >
              <span className="matrix-label">{d.label}</span>
              <div className="matrix-track">
                <motion.div
                  className="matrix-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${d.value * 100}%` }}
                  transition={{ delay: 0.3 + i * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  style={{ '--bar-color': getBarColor(d.value) }}
                />
              </div>
              <span className="matrix-val">{(d.value * 100).toFixed(0)}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Variant selector */}
      <motion.div
        className="variant-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="section-title">Mode</h2>
        <div className="variant-list">
          {VARIANTS.map(v => (
            <button
              key={v.id}
              className={`variant-btn ${variant === v.id ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_VARIANT', variant: v.id })}
            >
              <span className="variant-icon">{v.icon}</span>
              <div>
                <span className="variant-name">{v.label}</span>
                <span className="variant-desc">{v.desc}</span>
              </div>
              {variant === v.id && <span className="variant-check">✦</span>}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function getBarColor(val) {
  if (val > 0.7) return 'var(--accent-vivid)';
  if (val > 0.5) return 'var(--accent-cool)';
  return 'var(--accent-green)';
}
