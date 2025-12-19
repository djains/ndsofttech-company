import React, { useState, memo, useEffect } from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AsyncStorage from '@react-native-async-storage/async-storage';

import SplashScreen from "./src/screens/LoadingScreen/SplashScreen";
import LoadingScreen from "./src/screens/LoadingScreen/LoadingScreen";
import LoginScreen from "./src/screens/LoadingScreen/LoginScreen";
import { GameNavigator } from "./src/navigation/GameNavigator";
import { AuthProvider } from "./src/screens/WaxWallet/context/AuthContext";
import { getToken, verifyToken } from "./src/screens/LoadingScreen/loginApi";

const App = memo(() => {
  const [showSplash, setShowSplash] = useState(true);
  const [showLoading, setShowLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [loginTime, setLoginTime] = useState<number | null>(null);

  // Check for logout flag and authentication status (much less aggressive)
  useEffect(() => {
    if (isAuthenticated && isReady) {
      console.log('App: Setting up minimal auth monitoring');

      // Check for manual logout flag every 2 seconds (only for intentional logout)
      const logoutCheckInterval = setInterval(async () => {
        try {
          const logoutFlag = await AsyncStorage.getItem('@aosx_logout_flag');
          if (logoutFlag === 'true') {
            console.log('App: Manual logout flag detected');
            await AsyncStorage.removeItem('@aosx_logout_flag');
            setIsAuthenticated(false);
          }
        } catch (error) {
          console.error('App: Error checking logout flag:', error);
        }
      }, 2000); // Check every 2 seconds for manual logout

      // Very infrequent token validation (only every 5 minutes)
      const tokenCheckInterval = setInterval(async () => {
        try {
          const token = await getToken();
          if (!token) {
            console.log('App: No token found during periodic check');
            setIsAuthenticated(false);
          }
          // Don't verify token over network unless absolutely necessary
          // This prevents network-related logouts
        } catch (error) {
          console.error('App: Error during periodic token check:', error);
          // Don't logout on error - keep user logged in
        }
      }, 300000); // Check every 5 minutes (much less aggressive)

      return () => {
        clearInterval(logoutCheckInterval);
        clearInterval(tokenCheckInterval);
      };
    }
  }, [isAuthenticated, isReady]);

  // Show splash screen
  if (showSplash) {
    return (
      <>
        <StatusBar hidden={true} />
        <SplashScreen
          onFinish={() => {
            setShowSplash(false);
            setShowLoading(true);
          }}
        />
      </>
    );
  }

  // Show loading screen with dynamic loading
  if (showLoading) {
    return (
      <>
        <StatusBar hidden={true} />
        <LoadingScreen
          onFinish={(authResult: boolean) => {
            setShowLoading(false);
            setIsAuthenticated(authResult);
            setIsReady(true);
          }}
        />
      </>
    );
  }

  // Show login screen if not authenticated but ready
  if (isReady && !isAuthenticated) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AuthProvider>
            <StatusBar hidden={true} />
            <LoginScreen
              onLoginSuccess={() => {
                console.log('App: Login success, setting authenticated state');
                setLoginTime(Date.now());
                setIsAuthenticated(true);
              }}
            />
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  // Show HomeScreen if authenticated and ready
  if (isAuthenticated && isReady) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AuthProvider>
            <StatusBar hidden={true} />
            <GameNavigator />
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  // Show blank screen while transitioning
  return (
    <>
      <StatusBar hidden={true} />
    </>
  );
});

App.displayName = "App";

export default App;
