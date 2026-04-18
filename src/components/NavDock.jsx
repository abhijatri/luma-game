import { useGame } from '../store/GameContext';
import './NavDock.css';

const TABS = [
  { id: 'atlas',   icon: '◈', label: 'Atlas' },
  { id: 'veil',    icon: '✦', label: 'Veil'  },
  { id: 'profile', icon: '◉', label: 'Self'  },
];

export default function NavDock() {
  const { state, dispatch } = useGame();
  if (state.screen === 'encounter') return null;

  return (
    <nav className="nav-dock glass">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${state.screen === tab.id ? 'active' : ''}`}
          onClick={() => dispatch({ type: 'SET_SCREEN', screen: tab.id })}
        >
          <span className="nav-icon">{tab.icon}</span>
          <span className="nav-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
