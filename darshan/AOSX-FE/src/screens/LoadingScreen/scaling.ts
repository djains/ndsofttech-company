import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (your device dimensions - adjust these to your primary test device)
const baseWidth = 392;
const baseHeight = 851;

// Scale function for width
export const scaleWidth = (size: number) => {
  return (SCREEN_WIDTH / baseWidth) * size;
};

// Scale function for height
export const scaleHeight = (size: number) => {
  return (SCREEN_HEIGHT / baseHeight) * size;
};

// Scale function for fonts
export const scaleFont = (size: number) => {
  const scale = SCREEN_WIDTH / baseWidth;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Moderate scale - less aggressive scaling
export const moderateScale = (size: number, factor = 0.5) => {
  return size + (scaleWidth(size) - size) * factor;
};
