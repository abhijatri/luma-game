import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../store/GameContext';
import { getLuma } from '../data/luminae';
import LumaOrb from '../components/LumaOrb';
import './Veil.css';

export default function Veil() {
  const { state, dispatch } = useGame();
  const { bonded, journal } = state;

  const isEmpty = bonded.length === 0;

  return (
    <div className="screen veil-screen">
      {/* Header */}
      <motion.div
        className="veil-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="veil-title">Your Veil</h1>
        <p className="veil-subtitle">
          {isEmpty ? 'No bonds yet. Return to the Atlas.' : `${bonded.length} bond${bonded.length !== 1 ? 's' : ''} formed`}
        </p>
      </motion.div>

      {/* Empty state */}
      <AnimatePresence>
        {isEmpty && (
          <motion.div
            className="veil-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <span className="veil-empty-icon">◌</span>
            <p>The Veil is quiet.</p>
            <p className="veil-empty-sub">Resonate with a Luma to bring it here.</p>
            <button
              className="veil-go-atlas-btn"
              onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'atlas' })}
            >
              Open Atlas
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bonded grid */}
      <div className="veil-grid">
        {bonded.map((b, i) => {
          const luma = getLuma(b.lumaId);
          if (!luma) return null;
          const lastReading = journal.find(j => j.lumaId === luma.id && j.success);

          return (
            <motion.button
              key={luma.id}
              className="veil-card glass"
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              onClick={() => dispatch({ type: 'SET_ACTIVE_JOURNAL_LUMA', lumaId: luma.id })}
            >
              {/* Mini orb */}
              <div className="veil-card-orb" style={{ '--luma-glow': luma.glowColor }}>
                <LumaOrb luma={luma} emotionalState={1.0} />
                <div className="veil-card-orb-glow" />
              </div>

              <div className="veil-card-info">
                <div className="veil-card-name-row">
                  <span className="veil-card-name">{luma.name}</span>
                  <span className="veil-card-bonds">{b.bonds}✦</span>
                </div>
                <span className="veil-card-sub">{luma.subtitle}</span>
                {lastReading && (
                  <p className="veil-card-reading">"{lastReading.reading.slice(0, 52)}…"</p>
                )}
              </div>

              <div className="veil-card-arrow">›</div>
            </motion.button>
          );
        })}
      </div>

      {/* Recent journal */}
      {journal.length > 0 && (
        <motion.div
          className="veil-journal-recent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="veil-journal-title">Recent Resonances</h2>
          <div className="veil-journal-list">
            {journal.slice(0, 5).map((entry) => {
              const luma = getLuma(entry.lumaId);
              return (
                <motion.div
                  key={entry.id}
                  className={`journal-entry ${entry.success ? 'success' : ''}`}
                >
                  <div className="journal-entry-left">
                    <span
                      className="journal-entry-dot"
                      style={{ background: luma?.glowColor }}
                    />
                    <div>
                      <span className="journal-entry-name">{luma?.name}</span>
                      <span className="journal-entry-chord"> · {entry.chord}</span>
                    </div>
                  </div>
                  <p className="journal-entry-reading">"{entry.reading.slice(0, 44)}…"</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
