import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import Video from "react-native-video";
import { styles } from "../AttackScreen.styles";

interface VideoScreenProps {
  videoUrl: string;
  onEnd: () => void;
  showSkip?: boolean;
}

export const VideoScreen: React.FC<VideoScreenProps> = ({
  videoUrl,
  onEnd,
  showSkip = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.videoContainer}>
        <Video
          source={{ uri: videoUrl }}
          style={styles.fullScreenVideo}
          resizeMode="cover"
          repeat={false}
          muted={false}
          onEnd={onEnd}
          playInBackground={false}
          playWhenInactive={false}
        />
        {showSkip && (
          <TouchableOpacity style={styles.skipButton} onPress={onEnd}>
            <Text style={styles.skipButtonText}>Skip →</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
