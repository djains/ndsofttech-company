import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Image,
  TextInput,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  Text,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";
import { styles } from "./styles/LoginScreen.styles";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";
import { loginWithEmail, registerWithEmail, loginWithGoogle } from "./loginApi";
import AlertModal from "../../components/AlertModal";
 
import { GoogleSignin } from "@react-native-google-signin/google-signin";
 
const { height } = Dimensions.get("window");
 
interface LoginScreenProps {
  onLoginSuccess: () => void;
}
 
const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showLottie, setShowLottie] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: "success" as "success" | "error" | "info",
    title: "",
    message: "",
  });
 
  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId:
        "310116730134-3ia6r358p5lsfrf0e4qdcqn3mbgj3sng.apps.googleusercontent.com",
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });
  }, []);
 

 
  // Animation values
  const letterBottomSlide = useRef(new Animated.Value(-500)).current;
  const letterPageReveal = useRef(new Animated.Value(0)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const characterBounce = useRef(new Animated.Value(0)).current;
  const lottieRef = useRef<LottieView>(null);
 
  const formShownRef = useRef(false);
 
  useEffect(() => {
    if (lottieRef.current) {
      lottieRef.current.play();
    }
 
    Animated.loop(
      Animated.sequence([
        Animated.timing(characterBounce, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(characterBounce, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
 
    const playLottieRandomly = () => {
      const randomDelay = Math.random() * 10000 + 5000;
      setTimeout(() => {
        setShowLottie(true);
        lottieRef.current?.play();
      }, randomDelay);
    };
 
    Animated.parallel([
      Animated.timing(letterBottomSlide, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(letterPageReveal, {
        toValue: 1,
        duration: 1500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
 
    const revealListener = letterPageReveal.addListener(({ value }) => {
      if (value > 0.8 && !formShownRef.current) {
        formShownRef.current = true;
        setShowForm(true);
 
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
      }
    });
 
    playLottieRandomly();
 
    return () => {
      letterPageReveal.removeListener(revealListener);
    };
  }, []);
 
  const letterPageRevealHeight = letterPageReveal.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 1.5],
  });
 
  const characterTranslateY = characterBounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });
 
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
 
  const handleLogin = async () => {
    if (!email || !password) {
      setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Please fill in your email and password to continue " });
      return;
    }
 
    if (!validateEmail(email)) {
      setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Hmm, that email doesn't look quite right. Please check it " });
      return;
    }
 
    if (password.length < 6) {
      setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Your password needs to be at least 6 characters long " });
      return;
    }
 
    setIsLoading(true);
    let firebaseUser: any = null;
    
    try {
      // Import Firebase auth
      const auth = (await import("@react-native-firebase/auth")).default;

      // First, try to login with existing credentials (database first approach)
      try {
        const response = await loginWithEmail({ email, password });
        if (response.success) {
          // Database login successful, now sync with Firebase
          try {
            await auth().signInWithEmailAndPassword(email, password);
          } catch (firebaseError: any) {
            // If Firebase user doesn't exist but database user does, create Firebase user
            if (firebaseError.code === "auth/user-not-found" || 
                firebaseError.code === "auth/invalid-credential") {
              await auth().createUserWithEmailAndPassword(email, password);
            }
          }
          
          setAlertConfig({
            visible: true,
            type: "success",
            title: "Success",
            message: "Login successful!",
          });
          onLoginSuccess();
          return;
        }
      } catch (loginError: any) {
        // If login fails, try registration flow (database first)
        if (loginError.message && loginError.message.includes("Invalid email or password")) {
          // First attempt to register in database
          try {
            const name = email.split("@")[0];
            const registerResponse = await registerWithEmail({
              email,
              password,
              name,
            });
            
            if (registerResponse.success) {
              // Database registration successful, now create Firebase user
              try {
                const userCredential = await auth().createUserWithEmailAndPassword(email, password);
                firebaseUser = userCredential.user;
                
                setAlertConfig({
                  visible: true,
                  type: "success",
                  title: "Success",
                  message: "Account created successfully!",
                });
                onLoginSuccess();
                return;
              } catch (firebaseError: any) {
                // Firebase creation failed after successful database save
                console.error('Firebase user creation failed after database save:', firebaseError);
                
                if (firebaseError.code === "auth/email-already-in-use") {
                  // Firebase user already exists, try to sign in
                  try {
                    await auth().signInWithEmailAndPassword(email, password);
                  } catch (signInError) {
                    console.error('Failed to sign in to existing Firebase user:', signInError);
                  }
                }
                
                // Database user exists, so we can still proceed
                setAlertConfig({
                  visible: true,
                  type: "success",
                  title: "Success",
                  message: "Account created successfully!",
                });
                onLoginSuccess();
                return;
              }
            }
          } catch (registerError: any) {
            // Database registration failed, don't create Firebase user
            throw registerError;
          }
        } else {
          throw loginError;
        }
      }
    } catch (error: any) {
      // If we created a Firebase user but something failed, clean it up
      if (firebaseUser) {
        try {
          await firebaseUser.delete();
          console.log('Cleaned up Firebase user after error');
        } catch (cleanupError) {
          console.error('Failed to cleanup Firebase user:', cleanupError);
        }
      }

      let errorMessage = "Something went wrong with login. Please try again ";
 
      if (error.code === "auth/invalid-email") {
        errorMessage = "That email address doesn't look valid. Please check it ";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "This account is currently disabled. Please contact support ";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many login attempts. Take a break and try again in a few minutes ";
      } else if (error.code === "auth/network-request-failed") {
        errorMessage = "Can't connect right now. Please check your internet connection ";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Your password needs to be at least 6 characters long ";
      } else if (error.code === "auth/email-already-in-use") {
        errorMessage = "That password doesn't match. Give it another try! ";
      } else if (error.message) {
        errorMessage = error.message;
      }
 
      setAlertConfig({ visible: true, type: "error", title: "Oops!", message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };
 
  const handleGoogleLogin = async () => {
    let firebaseUser: any = null;
    
    try {
      setIsLoading(true);
 
      await GoogleSignin.signOut();
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
 
      const idToken =
        (userInfo as any)?.data?.idToken ||
        (userInfo as any)?.idToken ||
        (userInfo as any)?.user?.idToken;
 
      if (!idToken) {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Couldn't complete Google sign-in. Please try again " });
        return;
      }

      // Get user info from Google Sign-In
      const googleUserInfo = (userInfo as any)?.data?.user || (userInfo as any)?.user || userInfo;
      const email = googleUserInfo?.email || "";
      const name = googleUserInfo?.name || googleUserInfo?.displayName || email.split("@")[0] || "User";
      const profilePicture = googleUserInfo?.photo || undefined;

      if (!email) {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Couldn't get email from Google account. Please try again " });
        return;
      }

      // First, try to authenticate with backend (database first approach)
      try {
        const response = await loginWithGoogle({
          email: email,
          name: name,
          googleId: "temp-google-id", // We'll update this after Firebase auth
          profilePicture: profilePicture,
        });
 
        if (response.success) {
          // Database authentication successful, now create/sign in to Firebase
          try {
            const { GoogleAuthProvider, signInWithCredential } = await import("@react-native-firebase/auth");
            const auth = (await import("@react-native-firebase/auth")).default;
 
            const credential = GoogleAuthProvider.credential(idToken);
            const result = await signInWithCredential(auth(), credential);
            firebaseUser = result.user;

            setAlertConfig({
              visible: true,
              type: "success",
              title: "Success",
              message: "Google Sign-In successful!",
            });
            onLoginSuccess();
          } catch (firebaseError: any) {
            // Firebase authentication failed after successful database save
            console.error('Firebase Google auth failed after database save:', firebaseError);
            
            // Database user exists, so we can still proceed
            setAlertConfig({
              visible: true,
              type: "success",
              title: "Success",
              message: "Google Sign-In successful!",
            });
            onLoginSuccess();
          }
        }
      } catch (backendError: any) {
        // Database authentication failed, don't create Firebase user
        console.error('Backend Google auth failed:', backendError);
        throw backendError;
      }
    } catch (error: any) {
      // If we created a Firebase user but something failed, clean it up
      if (firebaseUser) {
        try {
          await firebaseUser.delete();
          console.log('Cleaned up Firebase user after Google auth error');
        } catch (cleanupError) {
          console.error('Failed to cleanup Firebase user after Google auth error:', cleanupError);
        }
      }

      if (error.code === "SIGN_IN_CANCELLED") {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Google sign-in was cancelled. No worries, try again when ready! " });
      } else if (error.code === "IN_PROGRESS") {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Google sign-in is already happening. Please wait a moment " });
      } else if (error.code === "PLAY_SERVICES_NOT_AVAILABLE") {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: "Google Play Services isn't available on this device " });
      } else {
        setAlertConfig({ visible: true, type: "error", title: "Oops!", message: error.message || "Google sign-in didn't work. Please try again " });
      }
    } finally {
      setIsLoading(false);
    }
  };
 
  const handleAnimationFinish = () => {
    setShowLottie(false);
  };
 
  return (
    <>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.container}>
          <Image
            source={{ uri: CLOUDINARY_URLS.PROFILE.bg }}
            style={styles.backgroundImage}
            resizeMode="cover"
          />
 
          <View style={styles.overlay} />
 
          {showLottie && (
            <LottieView
              ref={lottieRef}
              source={require("../../assets/animations/BirdFlock.json")}
              style={styles.lottieAnimation}
              loop={true}
              autoPlay={true}
              onAnimationFinish={handleAnimationFinish}
            />
          )}
 
          <Animated.Image
            source={{ uri: CLOUDINARY_URLS.LOGIN.loginCharacter }}
            style={[
              styles.characterImage,
              { transform: [{ translateY: characterTranslateY }] },
            ]}
            resizeMode="contain"
          />
 
          <View style={styles.contentContainer}>
            <View style={styles.letterContainer}>
              <Image
                source={{ uri: CLOUDINARY_URLS.LOGIN.letterTop }}
                style={styles.letterTop}
                resizeMode="contain"
              />
 
              <Animated.View
                style={[
                  styles.letterPage,
                  { height: letterPageRevealHeight, overflow: "hidden" },
                ]}
              >
                <Image
                  source={{ uri: CLOUDINARY_URLS.LOGIN.letterPage }}
                  style={{
                    width: "100%",
                    height: height * 1.15,
                    top: "2%",
                    marginTop: "-7.5%",
                  }}
                  resizeMode="contain"
                />
              </Animated.View>
 
              <Animated.Image
                source={{ uri: CLOUDINARY_URLS.LOGIN.letterBottom }}
                style={[
                  styles.letterBottom,
                  { transform: [{ translateY: letterBottomSlide }] },
                ]}
                resizeMode="contain"
              />
 
              {showForm && (
                <Animated.View
                  style={[styles.formContainer, { opacity: formOpacity }]}
                >
                  <View style={styles.emailPasswordContainer}>
                    <Image
                      source={{
                        uri: CLOUDINARY_URLS.LOGIN.loginEmailPassword,
                      }}
                      style={styles.inputContainer}
                      resizeMode="contain"
                    />
 
                    <TextInput
                      disableFullscreenUI={true}
                      style={styles.textInput}
                      placeholder="Email"
                      placeholderTextColor="#281508dc"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!isLoading}
                    />
 
                    <Image
                      source={{
                        uri: CLOUDINARY_URLS.LOGIN.loginEmailPassword,
                      }}
                      style={styles.inputPasswordContainer}
                      resizeMode="contain"
                    />
 
                    <TextInput
                      disableFullscreenUI={true}
                      style={styles.passwordInput}
                      placeholder="Password"
                      placeholderTextColor="#281508dc"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      style={styles.eyeButton}
                      onPress={() => setShowPassword(!showPassword)}
                      activeOpacity={0.7}
                      disabled={isLoading}
                    >
                      <Text style={styles.eyeIcon}>
                        {showPassword ? "🙉" : "🙈"}
                      </Text>
                    </TouchableOpacity>
                  </View>
 
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.loginSignupButton}
                      onPress={handleLogin}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Image
                          source={{
                            uri: CLOUDINARY_URLS.LOGIN.loginSignupButton,
                          }}
                          style={styles.buttonImage}
                          resizeMode="contain"
                        />
                      )}
                    </TouchableOpacity>
 
                    <TouchableOpacity
                      style={styles.googleButton}
                      onPress={handleGoogleLogin}
                      disabled={isLoading}
                    >
                      <Image
                        source={{
                          uri: CLOUDINARY_URLS.LOGIN.loginGoogleButton,
                        }}
                        style={styles.buttonImage}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              )}
            </View>
          </View>
        </View>
        {/* Alert Modal for Success and Errors */}
        <AlertModal
          visible={alertConfig.visible}
          type={alertConfig.type}
          title={alertConfig.title}
          message={alertConfig.message}
          onClose={() => {
            setAlertConfig({ ...alertConfig, visible: false });
            if (alertConfig.type === "success") {
              onLoginSuccess();
            }
          }}
        />
      </SafeAreaView>
     
    </>
  );
};
 
export default LoginScreen;