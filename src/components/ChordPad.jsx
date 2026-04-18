import { useState, useRef } from 'react';
import './ChordPad.css';

const CHORDS = [
  {
    id: 'stillness',
    icon: '◌',
    label: 'Stillness',
    hint: 'Hold & wait',
    color: '#7AB8E8',
    desc: 'Patient acceptance',
  },
  {
    id: 'reach',
    icon: '↑',
    label: 'Reach',
    hint: 'Open gesture',
    color: '#7AE8A8',
    desc: 'Vulnerability and openness',
  },
  {
    id: 'pulse',
    icon: '♦',
    label: 'Pulse',
    hint: 'Rhythmic tap',
    color: '#E8C87A',
    desc: 'Rhythmic synchrony',
  },
  {
    id: 'spiral',
    icon: '◎',
    label: 'Spiral',
    hint: 'Circular draw',
    color: '#C87AE8',
    desc: 'Curiosity and invitation',
  },
  {
    id: 'fracture',
    icon: '✕',
    label: 'Fracture',
    hint: 'Sharp tap',
    color: '#E87A7A',
    desc: 'Challenge and directness',
  },
  {
    id: 'veil',
    icon: '◗',
    label: 'Veil',
    hint: 'Cover gently',
    color: '#E8D4F4',
    desc: 'Protection and shelter',
  },
];

export default function ChordPad({ onChord, disabled }) {
  const [activeChord, setActiveChord] = useState(null);
  const [pulsing, setPulsing] = useState(null);
  const timerRef = useRef(null);

  const handleChord = (chord) => {
    if (disabled || activeChord) return;
    setActiveChord(chord.id);
    setPulsing(chord.id);

    // Stillness requires a brief hold — simulate with a small delay
    const delay = chord.id === 'stillness' ? 600 : 0;
    timerRef.current = setTimeout(() => {
      onChord(chord.id);
      setTimeout(() => { setActiveChord(null); setPulsing(null); }, 1400);
    }, delay);
  };

  return (
    <div className={`chord-pad ${disabled ? 'disabled' : ''}`}>
      <p className="chord-pad-hint">Choose how to resonate</p>
      <div className="chord-grid">
        {CHORDS.map(chord => (
          <button
            key={chord.id}
            className={`chord-btn ${activeChord === chord.id ? 'active' : ''} ${pulsing === chord.id ? 'pulsing' : ''}`}
            style={{ '--chord-color': chord.color }}
            onClick={() => handleChord(chord)}
            disabled={disabled || !!activeChord}
          >
            <span className="chord-icon">{chord.icon}</span>
            <span className="chord-label">{chord.label}</span>
            <span className="chord-hint">{chord.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
