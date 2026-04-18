const STORAGE_KEY = 'luma_personality_matrix';
const HISTORY_KEY = 'luma_interaction_history';

const ARCHETYPES = [
  { id: 'seeker',    label: 'Seeker',    desc: 'You move toward the unknown without hesitation.' },
  { id: 'mirror',    label: 'Mirror',    desc: 'You reflect before you respond. Others feel understood.' },
  { id: 'architect', label: 'Architect', desc: 'You look for patterns in everything.' },
  { id: 'wanderer',  label: 'Wanderer',  desc: 'You trust the drift more than the destination.' },
  { id: 'tide',      label: 'Tide',      desc: 'You move in cycles. Your presence is rhythmic.' },
  { id: 'root',      label: 'Root',      desc: 'You hold still long after others have moved.' },
  { id: 'storm',     label: 'Storm',     desc: 'Your intensity shapes what\'s around you.' },
  { id: 'bridge',    label: 'Bridge',    desc: 'You connect what was separate.' },
];

const defaultMatrix = () => ({
  patience:  0.5,
  boldness:  0.5,
  rhythm:    0.5,
  curiosity: 0.5,
  stillness: 0.5,
  intensity: 0.5,
  timing:    0.5,
  interactions: 0,
  bonds: 0,
  chordHistory: [],
  archetypeId: null,
  firstSeen: Date.now(),
});

export function loadMatrix() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...defaultMatrix(), ...JSON.parse(stored) } : defaultMatrix();
  } catch { return defaultMatrix(); }
}

export function saveMatrix(matrix) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(matrix)); } catch {}
}

export function recordInteraction(matrix, { chord, lumaState, waitTime, success }) {
  const updated = { ...matrix };
  const alpha = 0.15;

  const ema = (current, value) => current * (1 - alpha) + value * alpha;

  // Patience: did the player wait?
  const patienceSignal = Math.min(waitTime / 3000, 1);
  updated.patience = ema(updated.patience, patienceSignal);

  // Boldness: first-move chords
  const boldChords = ['fracture', 'spiral', 'pulse'];
  const calmChords = ['stillness', 'veil', 'reach'];
  if (boldChords.includes(chord))  updated.boldness = ema(updated.boldness, 0.8);
  if (calmChords.includes(chord))  updated.boldness = ema(updated.boldness, 0.2);

  // Stillness tracking
  if (chord === 'stillness') updated.stillness = ema(updated.stillness, 0.9);
  else                        updated.stillness = ema(updated.stillness, 0.3);

  // Intensity (simplified — fracture = high, stillness = low)
  const intensityMap = { fracture: 0.9, pulse: 0.7, spiral: 0.6, reach: 0.4, veil: 0.2, stillness: 0.1 };
  updated.intensity = ema(updated.intensity, intensityMap[chord] ?? 0.5);

  // Curiosity (using non-obvious chords signals curiosity)
  if (chord === 'spiral' || chord === 'veil') updated.curiosity = ema(updated.curiosity, 0.8);

  // Chord history
  updated.chordHistory = [...(updated.chordHistory || []).slice(-19), chord];
  updated.interactions = (updated.interactions || 0) + 1;
  if (success) updated.bonds = (updated.bonds || 0) + 1;

  // Derive archetype after 5+ interactions
  if (updated.interactions >= 5) {
    updated.archetypeId = deriveArchetype(updated);
  }

  return updated;
}

function deriveArchetype(m) {
  if (m.patience > 0.7 && m.stillness > 0.65)    return 'root';
  if (m.boldness > 0.7  && m.intensity > 0.65)   return 'storm';
  if (m.curiosity > 0.7 && m.boldness > 0.55)     return 'seeker';
  if (m.stillness > 0.6 && m.curiosity > 0.6)     return 'wanderer';
  if (m.patience > 0.6  && m.boldness < 0.45)     return 'mirror';
  if (m.rhythm > 0.6    && m.intensity > 0.5)     return 'tide';
  if (m.curiosity > 0.55 && m.patience > 0.55)    return 'architect';
  return 'bridge';
}

export function getArchetype(archetypeId) {
  return ARCHETYPES.find(a => a.id === archetypeId) || ARCHETYPES[7];
}

export function getChordAffinity(matrix, chord) {
  const map = {
    stillness: matrix.patience,
    reach:     (matrix.patience + matrix.curiosity) / 2,
    pulse:     matrix.rhythm,
    spiral:    matrix.curiosity,
    fracture:  matrix.boldness,
    veil:      1 - matrix.intensity,
  };
  return map[chord] ?? 0.5;
}
