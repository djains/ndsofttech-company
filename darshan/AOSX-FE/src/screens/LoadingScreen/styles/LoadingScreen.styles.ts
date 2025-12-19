import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
  },
  loadingLogo: {
    position: 'absolute',
    top: height * 0.12,
    alignSelf: 'center',
    left: '25%',
    width: width * 0.6,
    height: height * 0.35,
  },
  loadingBarContainer: {
    position: 'absolute',
    bottom: height * 0.05,
    right: width * 0.05,
    width: width * 0.4,
    height: height * 0.08,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  progressContainer: {
    position: 'absolute',
    width: '46.8%',
    height: '55%',
    overflow: 'hidden',
    backgroundColor: '#0d2830',
    borderRadius: 5,
    right: '22%',
  },
  progressMask: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#00a8cc',
  },
  glowEffect: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    width: width * 0.2,
    backgroundColor: '#ffffff',
    shadowColor: '#00d9ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 25,
    opacity: 0.7,
  },
  loadingBarImage: {
    position: 'absolute',
    width: '85.5%',
    // bottom: -90,
    left: '15.5%',
    height: '650%',
    zIndex: 10,
    // marginTop: 30
  },
});
