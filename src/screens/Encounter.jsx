import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../store/GameContext';
import { getLuma } from '../data/luminae';
import LumaOrb from '../components/LumaOrb';
import ChordPad from '../components/ChordPad';
import './Encounter.css';

const PHASES = { APPROACH: 'approach', RESONATE: 'resonate', READING: 'reading', BOND: 'bond', DRIFT: 'drift' };

export default function Encounter() {
  const { state, dispatch } = useGame();
  const luma = getLuma(state.encounter?.lumaId);

  const [phase, setPhase]       = useState(PHASES.APPROACH);
  const [chosenChord, setChord] = useState(null);
  const [reading, setReading]   = useState('');
  const [success, setSuccess]   = useState(false);
  const [reacting, setReacting] = useState(false);
  const [emotionalState, setEmotional] = useState(0.5);
  const [showBondAnim, setBondAnim]    = useState(false);
  const [waitSeconds, setWaitSeconds]  = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    // Approach timer
    timerRef.current = setInterval(() => setWaitSeconds(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (phase === PHASES.APPROACH && waitSeconds >= 3) setPhase(PHASES.RESONATE);
  }, [waitSeconds, phase]);

  if (!luma) return null;

  const handleChord = (chord) => {
    if (phase !== PHASES.RESONATE) return;
    clearInterval(timerRef.current);

    const isOpen    = luma.openChords.includes(chord);
    const isNeutral = luma.neutralChords.includes(chord);
    const isWithdraw = luma.withdrawChords.includes(chord);

    const won = isOpen;
    const readingText = luma.readings[chord] || 'It was still for a long moment.';

    setChord(chord);
    setReacting(true);
    setEmotional(isOpen ? 1.8 : isNeutral ? 0.9 : 0.3);
    setSuccess(won);
    setReading(readingText);

    dispatch({
      type: 'RESOLVE_ENCOUNTER',
      chord,
      success: won,
      reading: readingText,
    });

    setTimeout(() => {
      setReacting(false);
      setPhase(PHASES.READING);
    }, 700);

    setTimeout(() => {
      if (won) {
        setBondAnim(true);
        setPhase(PHASES.BOND);
      } else {
        setPhase(PHASES.DRIFT);
      }
    }, 2800);
  };

  const handleExit = () => {
    dispatch({ type: 'END_ENCOUNTER' });
  };

  const phaseLabel = {
    [PHASES.APPROACH]: 'Approaching…',
    [PHASES.RESONATE]: 'Choose how to resonate',
    [PHASES.READING]:  '',
    [PHASES.BOND]:     '',
    [PHASES.DRIFT]:    '',
  }[phase];

  return (
    <div className="screen encounter-screen">
      {/* Background shimmer */}
      <div className="encounter-bg" style={{ '--luma-glow': luma.glowColor }} />

      {/* Back button */}
      <button className="encounter-back" onClick={handleExit}>
        ← Leave
      </button>

      {/* Luma name */}
      <motion.div
        className="encounter-luma-meta"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <span className="encounter-luma-name">{luma.name}</span>
        <span className="encounter-luma-sub">{luma.subtitle}</span>
        <span className="encounter-rarity" data-rarity={luma.rarity}>{luma.rarity}</span>
      </motion.div>

      {/* Luma orb — takes up top 55% */}
      <div className="encounter-orb-zone">
        <LumaOrb
          luma={luma}
          emotionalState={emotionalState}
          reacting={reacting}
        />

        {/* Approach breathing hint */}
        <AnimatePresence>
          {phase === PHASES.APPROACH && (
            <motion.div
              className="approach-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.7, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              exit={{ opacity: 0 }}
            >
              <span>breathe</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom panel */}
      <div className="encounter-bottom">

        {/* Resonance Reading */}
        <AnimatePresence>
          {(phase === PHASES.READING || phase === PHASES.BOND || phase === PHASES.DRIFT) && reading && (
            <motion.div
              className={`resonance-reading ${success ? 'success' : 'withdraw'}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="reading-chord-label">{chosenChord}</span>
              <p className="reading-text">"{reading}"</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bond animation */}
        <AnimatePresence>
          {phase === PHASES.BOND && (
            <motion.div
              className="bond-result"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <motion.div
                className="bond-glow"
                style={{ '--luma-glow': luma.glowColor }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="bond-icon">✦</span>
              <p className="bond-text">Bonded with {luma.name}</p>
              <button className="bond-continue-btn" onClick={handleExit}>
                Return to Atlas
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drift away */}
        <AnimatePresence>
          {phase === PHASES.DRIFT && (
            <motion.div
              className="drift-result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <p className="drift-text">It drifted away. It may return.</p>
              <button className="drift-continue-btn" onClick={handleExit}>
                Back to Atlas
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chord pad — only shown during RESONATE */}
        <AnimatePresence>
          {phase === PHASES.RESONATE && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <ChordPad
                onChord={handleChord}
                disabled={phase !== PHASES.RESONATE}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Approach phase hint */}
        <AnimatePresence>
          {phase === PHASES.APPROACH && (
            <motion.div
              className="approach-phase-info"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="approach-desc">{luma.description}</p>
              <p className="approach-wait">Observe first…</p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
