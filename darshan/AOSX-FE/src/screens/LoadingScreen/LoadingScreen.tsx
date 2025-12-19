import React, { useEffect, useRef, useState } from 'react';
import { View, Image, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles/LoadingScreen.styles';
import { CLOUDINARY_URLS } from '../../constants/cloudinary';
import { getToken, verifyToken, getUserData } from './loginApi';

interface LoadingScreenProps {
  onFinish: (isAuthenticated: boolean) => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onFinish }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowPositionAnim = useRef(new Animated.Value(-100)).current;
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [authResult, setAuthResult] = useState<boolean>(false);

  useEffect(() => {
    // Start glow sweep animation - repeating
    Animated.loop(
      Animated.timing(glowPositionAnim, {
        toValue: 100,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Start background loading process
    const loadResources = async () => {
      try {
        // Step 1: Preload critical images (20% progress)
        setLoadingProgress(0.2);
        const criticalImages = [
          CLOUDINARY_URLS.HOME.MAP,
          CLOUDINARY_URLS.HOME.HEALTH_BAR,
          CLOUDINARY_URLS.HOME.STAMINA_BAR,
          // Note: Skipping PROFILE image due to 404 error
        ].filter(Boolean);
        
        // Preload images with error handling
        await Promise.allSettled(
          criticalImages.map(async (url) => {
            try {
              await Image.prefetch(url);
              console.log('LoadingScreen: Successfully preloaded:', url);
            } catch (error) {
              console.warn('LoadingScreen: Failed to preload image:', url, error);
            }
          })
        );

        // Step 2: Check authentication (40% progress)
        setLoadingProgress(0.4);
        const token = await getToken();
        let isAuthenticated = false;
        
        console.log('LoadingScreen: Token exists:', !!token);
        
        if (token) {
          try {
            const isValid = await verifyToken();
            isAuthenticated = isValid;
            console.log('LoadingScreen: Token verification result:', isValid);
          } catch (verifyError) {
            console.log('LoadingScreen: Token verification failed:', verifyError);
            // Always check for cached user data as fallback
            try {
              const userData = await getUserData();
              if (userData && userData.id) {
                console.log('LoadingScreen: Using cached user data (offline mode)');
                isAuthenticated = true;
              } else {
                console.log('LoadingScreen: No cached user data available');
                isAuthenticated = false;
              }
            } catch (userDataError) {
              console.log('LoadingScreen: Error getting user data:', userDataError);
              isAuthenticated = false;
            }
          }
        } else {
          console.log('LoadingScreen: No token found');
        }

        // Step 3: Preload more resources (70% progress)
        setLoadingProgress(0.7);
        const additionalImages = [
          CLOUDINARY_URLS.HOME.ATTACK,
          CLOUDINARY_URLS.HOME.STAKE,
          CLOUDINARY_URLS.HOME.MISSION_REWARD,
          CLOUDINARY_URLS.HOME.LEADERBOARD,
        ];
        
        // Preload additional images with error handling
        await Promise.allSettled(
          additionalImages.map(async (url) => {
            try {
              await Image.prefetch(url);
              console.log('LoadingScreen: Successfully preloaded:', url);
            } catch (error) {
              console.warn('LoadingScreen: Failed to preload image:', url, error);
            }
          })
        );

        // Step 4: Final preparations (90% progress)
        setLoadingProgress(0.9);
        await new Promise(resolve => setTimeout(() => resolve(undefined), 300)); // Small delay for smooth UX

        // Step 5: Complete (100% progress)
        setLoadingProgress(1);
        setAuthResult(isAuthenticated);
        setIsAuthChecked(true);

        console.log('LoadingScreen: Final authentication result:', isAuthenticated);

        // Wait a bit for the progress bar to complete visually
        setTimeout(() => {
          onFinish(isAuthenticated);
        }, 500);

      } catch (error) {
        console.error('Loading error:', error);
        // On error, still proceed but mark as not authenticated
        setLoadingProgress(1);
        setAuthResult(false);
        setIsAuthChecked(true);
        setTimeout(() => {
          onFinish(false);
        }, 500);
      }
    };

    loadResources();
  }, [onFinish]);

  // Update progress animation based on actual loading progress
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: loadingProgress,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [loadingProgress, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
      {/* Background Image */}
      <Image
        source={{uri: CLOUDINARY_URLS.LOADINGSCREEN.loadingBg}}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Loading Logo */}
      <Image
        source={{uri: CLOUDINARY_URLS.LOADINGSCREEN.loadingLogo}}
        style={styles.loadingLogo}
        resizeMode="contain"
      />

      {/* Loading Bar Container */}
      <View style={styles.loadingBarContainer}>
        {/* Progress container - behind the loading bar frame */}
        <View style={styles.progressContainer}>
          {/* Animated progress mask */}
          <Animated.View
            style={[
              styles.progressMask,
              {
                width: progressWidth,
              },
            ]}
          >
            {/* Cyan fill */}
            <View style={styles.progressFill} />

            {/* Moving glow effect */}
            <Animated.View
              style={[
                styles.glowEffect,
                {
                  transform: [
                    {
                      translateX: glowPositionAnim.interpolate({
                        inputRange: [-100, 100],
                        outputRange: ['-100%', '100%'],
                      }),
                    },
                  ],
                },
              ]}
            />
          </Animated.View>
        </View>

        {/* Loading bar frame image on top */}
        <Image
          source={{uri: CLOUDINARY_URLS.LOADINGSCREEN.loadingBarImage}}
          style={styles.loadingBarImage}
          resizeMode="contain"
        />
      </View>
    </View>
    </SafeAreaView>
  );
};

export default LoadingScreen;