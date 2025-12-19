import React, { memo } from "react";
import { Image, ImageStyle, StyleProp } from "react-native";

interface OptimizedImageProps {
  uri: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: "cover" | "contain" | "stretch" | "repeat" | "center";
}

const OptimizedImage: React.FC<OptimizedImageProps> = memo(
  ({ uri, style, resizeMode = "cover" }) => {
    return <Image source={{ uri }} style={style} resizeMode={resizeMode} />;
  }
);

OptimizedImage.displayName = "OptimizedImage";

export default OptimizedImage;
