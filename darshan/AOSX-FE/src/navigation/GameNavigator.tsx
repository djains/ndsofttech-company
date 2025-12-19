import React, { useState, useCallback, Suspense, lazy } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { CloudCurtainLoader } from './CloudCurtainLoader';

// Import HomeScreen normally for instant load (preloaded during LoadingScreen)
import HomeScreen from '../screens/HomeScreen/HomeScreen';
import RewardsScreen from '../screens/RewardsScreen/RewardsScreen';
import ViewMissionScreen from '../screens/MissionsScreen/ViewMissionScreen';

// Lazy load other screens for better performance
const ProfileScreen = lazy(() => import('../screens/ProfileScreen/ProfileScreen'));
const StakeScreen = lazy(() => import('../screens/StackScreenParts/StackScreen'));
const LeaderboardScreen = lazy(() => import('../screens/leaderboard/LeaderboardScreen'));
const AttackScreen = lazy(() => import('../screens/AttackScreen/AttackScreen'));
const MissionRewardScreen = lazy(() => import('../screens/MissionsScreen/MissionsScreen'));
const StakeSuccess = lazy(() => import('../screens/StackScreenParts/StackSuccess'));
const StakeNft = lazy(() => import('../screens/StackScreenParts/StackNft'));
const StakedNfts = lazy(() => import('../screens/StackScreenParts/StakedNfts'));
const StakeNFTScreen = lazy(() => import('../screens/StackScreenParts/StakeNFTScreen'));
const StakedNFTDisplay = lazy(() => import('../screens/StackScreenParts/StakedNFTDisplay'));
const StakeTokenScreen = lazy(() => import('../screens/StackScreenParts/StakeTokenScreen'));
const StakedTokensDisplay = lazy(() => import('../screens/StackScreenParts/StakedTokensDisplay'));
// Import RewardsScreen and ViewMissionScreen normally (instant load)

// Screen types
export type ScreenName = 
  | 'Home'
  | 'Profile'
  | 'Leaderboard'
  | 'Stake'
  | 'Attack'
  | 'DailyReward'
  | 'MissionReward'
  | 'ViewMission'
  | 'StakeSuccess'
  | 'StakeNft'
  | 'StakedNfts'
  | 'StakeNFT'
  | 'StakedNFTDisplay'
  | 'StakeToken'
  | 'StakedTokensDisplay';

export type ScreenParams = {
  Home: undefined;
  Profile: undefined;
  Leaderboard: undefined;
  Stake: undefined;
  Attack: undefined;
  DailyReward: undefined;
  MissionReward: undefined;
  ViewMission: { mission: any; walletId: string; type: 'daily' | 'weekly' };
  StakeSuccess: undefined;
  StakeNft: undefined;
  StakedNfts: undefined;
  StakeNFT: undefined;
  StakedNFTDisplay: undefined;
  StakeToken: undefined;
  StakedTokensDisplay: undefined;
};

// Navigation context
type NavigationContextType = {
  currentScreen: ScreenName;
  navigate: <T extends ScreenName>(screen: T, params?: ScreenParams[T]) => void;
  goBack: () => void;
  params: any;
};

export const NavigationContext = React.createContext<NavigationContextType>({
  currentScreen: 'Home',
  navigate: () => {},
  goBack: () => {},
  params: undefined,
});

// Custom hook to use navigation
export const useGameNavigation = () => {
  const context = React.useContext(NavigationContext);
  if (!context) {
    throw new Error('useGameNavigation must be used within GameNavigator');
  }
  return context;
};

// Screen wrapper with suspense
const ScreenWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<CloudCurtainLoader />}>
    <Animated.View 
      entering={FadeIn.duration(50)} 
      exiting={FadeOut.duration(50)}
      style={styles.screenContainer}
    >
      {children}
    </Animated.View>
  </Suspense>
);

export const GameNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Home');
  const [screenParams, setScreenParams] = useState<any>(undefined);
  const [history, setHistory] = useState<ScreenName[]>(['Home']);

  const navigate = useCallback(<T extends ScreenName>(screen: T, params?: ScreenParams[T]) => {
    setCurrentScreen(screen);
    setScreenParams(params);
    setHistory(prev => [...prev, screen]);
  }, []);

  const goBack = useCallback(() => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // Remove current
      const previousScreen = newHistory[newHistory.length - 1];
      setCurrentScreen(previousScreen);
      setHistory(newHistory);
      setScreenParams(undefined);
    }
  }, [history]);

  const navigationValue: NavigationContextType = {
    currentScreen,
    navigate,
    goBack,
    params: screenParams,
  };

  // Render only the current screen
  const renderScreen = () => {
    switch (currentScreen) {
      case 'Home':
        return (
          <Animated.View 
            entering={FadeIn.duration(50)} 
            exiting={FadeOut.duration(50)}
            style={styles.screenContainer}
          >
            <HomeScreen />
          </Animated.View>
        );
      case 'Profile':
        return (
          <ScreenWrapper>
            <ProfileScreen />
          </ScreenWrapper>
        );
      case 'Leaderboard':
        return (
          <ScreenWrapper>
            <LeaderboardScreen />
          </ScreenWrapper>
        );
      case 'Stake':
        return (
          <ScreenWrapper>
            <StakeScreen />
          </ScreenWrapper>
        );
      case 'Attack':
        return (
          <ScreenWrapper>
            <AttackScreen />
          </ScreenWrapper>
        );
      case 'DailyReward':
        return (
          <Animated.View 
            entering={FadeIn.duration(50)} 
            exiting={FadeOut.duration(50)}
            style={styles.screenContainer}
          >
            <RewardsScreen />
          </Animated.View>
        );
      case 'MissionReward':
        return (
          <ScreenWrapper>
            <MissionRewardScreen />
          </ScreenWrapper>
        );
      case 'ViewMission':
        return (
          <Animated.View 
            entering={FadeIn.duration(50)} 
            exiting={FadeOut.duration(50)}
            style={styles.screenContainer}
          >
            <ViewMissionScreen />
          </Animated.View>
        );
      case 'StakeSuccess':
        return (
          <ScreenWrapper>
            <StakeSuccess />
          </ScreenWrapper>
        );
      case 'StakeNft':
        return (
          <ScreenWrapper>
            <StakeNft />
          </ScreenWrapper>
        );
      case 'StakedNfts':
        return (
          <ScreenWrapper>
            <StakedNfts />
          </ScreenWrapper>
        );
      case 'StakeNFT':
        return (
          <ScreenWrapper>
            <StakeNFTScreen />
          </ScreenWrapper>
        );
      case 'StakedNFTDisplay':
        return (
          <ScreenWrapper>
            <StakedNFTDisplay />
          </ScreenWrapper>
        );
      case 'StakeToken':
        return (
          <ScreenWrapper>
            <StakeTokenScreen />
          </ScreenWrapper>
        );
      case 'StakedTokensDisplay':
        return (
          <ScreenWrapper>
            <StakedTokensDisplay />
          </ScreenWrapper>
        );
      default:
        return (
          <Animated.View 
            entering={FadeIn.duration(50)} 
            exiting={FadeOut.duration(50)}
            style={styles.screenContainer}
          >
            <HomeScreen />
          </Animated.View>
        );
    }
  };

  return (
    <NavigationContext.Provider value={navigationValue}>
      <View style={styles.container}>
        {renderScreen()}
      </View>
    </NavigationContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  screenContainer: {
    flex: 1,
  },
});
