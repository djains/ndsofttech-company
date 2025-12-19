// Compatibility layer for screens still using React Navigation API
import { useGameNavigation } from './GameNavigator';

export const useNavigation = () => {
  const { navigate, goBack, params } = useGameNavigation();

  return {
    navigate,
    goBack,
    getParam: (key: string) => params?.[key],
    setParams: () => {}, // Not needed in simple navigation
    getState: () => ({ routes: [], index: 0 }),
    addListener: () => () => {}, // No-op for compatibility
  };
};

export const useRoute = () => {
  const { params } = useGameNavigation();
  return {
    params: params || {},
    key: 'route-key',
    name: 'current-route',
  };
};

export const useFocusEffect = (callback: () => void | (() => void)) => {
  const { currentScreen } = useGameNavigation();
  
  React.useEffect(() => {
    const cleanup = callback();
    return cleanup;
  }, [currentScreen]);
};

// Re-export for convenience
export { useGameNavigation };

import React from 'react';
