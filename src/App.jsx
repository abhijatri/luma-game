import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider, useGame } from './store/GameContext';
import Atlas    from './screens/Atlas';
import Encounter from './screens/Encounter';
import Veil     from './screens/Veil';
import Profile  from './screens/Profile';
import Chamber  from './screens/Chamber';
import NavDock  from './components/NavDock';

const SCREEN_VARIANTS = {
  initial:  { opacity: 0, y: 12 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -8 },
};

function GameContent() {
  const { state } = useGame();
  const { screen } = state;

  return (
    <div className="mobile-frame">
      <AnimatePresence mode="wait">
        {screen === 'atlas' && (
          <motion.div key="atlas" style={{ position: 'absolute', inset: 0 }} {...SCREEN_VARIANTS}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
            <Atlas />
          </motion.div>
        )}
        {screen === 'encounter' && (
          <motion.div key="encounter" style={{ position: 'absolute', inset: 0 }} {...SCREEN_VARIANTS}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <Encounter />
          </motion.div>
        )}
        {screen === 'veil' && (
          <motion.div key="veil" style={{ position: 'absolute', inset: 0 }} {...SCREEN_VARIANTS}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
            <Veil />
          </motion.div>
        )}
        {screen === 'profile' && (
          <motion.div key="profile" style={{ position: 'absolute', inset: 0 }} {...SCREEN_VARIANTS}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
            <Profile />
          </motion.div>
        )}
        {screen === 'chamber' && (
          <motion.div key="chamber" style={{ position: 'absolute', inset: 0 }} {...SCREEN_VARIANTS}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
            <Chamber />
          </motion.div>
        )}
      </AnimatePresence>

      <NavDock />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
