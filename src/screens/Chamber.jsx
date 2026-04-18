import { motion } from 'framer-motion';
import { useGame } from '../store/GameContext';
import { getLuma } from '../data/luminae';
import LumaOrb from '../components/LumaOrb';
import './Chamber.css';

export default function Chamber() {
  const { state, dispatch } = useGame();
  const luma = getLuma(state.activeJournalLuma);
  const bondData = state.bonded.find(b => b.lumaId === state.activeJournalLuma);
  const entries  = state.journal.filter(j => j.lumaId === state.activeJournalLuma);

  if (!luma || !bondData) {
    return (
      <div className="screen chamber-screen">
        <button className="chamber-back" onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'veil' })}>
          ← Back
        </button>
        <p style={{ color: 'var(--text-3)', padding: '40px 20px', textAlign: 'center' }}>Not found.</p>
      </div>
    );
  }

  return (
    <div className="screen chamber-screen">
      {/* Back */}
      <button
        className="chamber-back"
        onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'veil' })}
      >
        ← Veil
      </button>

      {/* Background glow */}
      <div className="chamber-bg" style={{ '--luma-glow': luma.glowColor }} />

      {/* Luma orb */}
      <motion.div
        className="chamber-orb"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <LumaOrb luma={luma} emotionalState={1.0} />
        <div className="chamber-orb-glow" style={{ '--luma-glow': luma.glowColor }} />
      </motion.div>

      {/* Name & stats */}
      <motion.div
        className="chamber-meta"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="chamber-name">{luma.name}</h1>
        <p className="chamber-sub">{luma.subtitle}</p>
        <div className="chamber-stats">
          <div className="cs-item">
            <span className="cs-val">{bondData.bonds}</span>
            <span className="cs-label">Bonds</span>
          </div>
          <div className="cs-item">
            <span className="cs-val">{entries.length}</span>
            <span className="cs-label">Encounters</span>
          </div>
          <div className="cs-item">
            <span className="cs-val" style={{ textTransform: 'capitalize' }}>{luma.rarity}</span>
            <span className="cs-label">Rarity</span>
          </div>
        </div>
      </motion.div>

      {/* Description */}
      <motion.p
        className="chamber-desc"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {luma.description}
      </motion.p>

      {/* Journal entries */}
      {entries.length > 0 && (
        <motion.div
          className="chamber-journal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <h2 className="chamber-journal-title">Drift Journal</h2>
          <div className="chamber-journal-list">
            {entries.map((e, i) => (
              <motion.div
                key={e.id}
                className={`cj-entry ${e.success ? 'success' : ''}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
              >
                <div className="cj-entry-header">
                  <span className="cj-chord">{e.chord}</span>
                  {e.success && <span className="cj-bonded">✦ bonded</span>}
                  <span className="cj-time">{new Date(e.ts).toLocaleDateString()}</span>
                </div>
                <p className="cj-reading">"{e.reading}"</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Encounter again */}
      <motion.div
        className="chamber-actions"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <button
          className="chamber-encounter-btn"
          onClick={() => dispatch({ type: 'START_ENCOUNTER', lumaId: luma.id })}
        >
          Encounter Again
        </button>
      </motion.div>
    </div>
  );
}
