import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageBackground,
} from "react-native";
import { CLOUDINARY_URLS } from "../../../constants/cloudinary";
import { styles } from "./RewardModalStyles";

interface RewardModalProps {
  visible: boolean;
  stake: any;
  onClose: () => void;
  onClaim: () => void;
  onUnstake: () => void;
}

const SECONDS_IN_YEAR = 365 * 24 * 3600;

function calculateReward(principal: number, apy: number, elapsedSec: number) {
  if (elapsedSec <= 0) return 0;
  const growthFactor = Math.pow(1 + apy, elapsedSec / SECONDS_IN_YEAR);
  return principal * (growthFactor - 1);
}

function formatTime(seconds: number) {
  if (seconds <= 0) return "00:00:00";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}`;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  visible,
  stake,
  onClose,
  onClaim,
  onUnstake,
}) => {
  const [currentReward, setCurrentReward] = useState(0);
  const [previousReward, setPreviousReward] = useState(0);
  const [rewardPerSecond, setRewardPerSecond] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!visible || !stake) return;

    const updateReward = () => {
      const now = Date.now();
      const startTime = new Date(stake.startTime).getTime();
      const elapsed = Math.floor((now - startTime) / 1000);
      const effective = Math.min(elapsed, stake.durationSec);
      const remaining = Math.max(0, stake.durationSec - elapsed);

      const newReward = calculateReward(
        stake.principal || 1,
        stake.apy,
        effective
      );

      if (elapsed > 0) {
        const rewardAtPrevSecond = calculateReward(
          stake.principal || 1,
          stake.apy,
          effective - 1
        );
        setRewardPerSecond(newReward - rewardAtPrevSecond);
      }

      setElapsedTime(elapsed);
      setTimeRemaining(remaining);
      setPreviousReward(currentReward);
      setCurrentReward(newReward);
    };

    updateReward();
    const interval = setInterval(updateReward, 1000);

    return () => clearInterval(interval);
  }, [visible, stake]);

  if (!stake) return null;

  const isCompleted = timeRemaining === 0;
  const progress = (elapsedTime / stake.durationSec) * 100;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>

        {/* Frame ON TOP */}
        <ImageBackground
          source={{ uri: CLOUDINARY_URLS.STAKESCREEN.table_frame }}
          resizeMode="stretch"
          style={styles.frameContainer}
        />

        {/* CONTENT BELOW FRAME */}
        <View style={styles.contentWrapper}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Stake Rewards</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Image
                source={{ uri: CLOUDINARY_URLS.STAKESCREEN.x_button }}
                style={styles.closeIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>

          </View>

          {/* Scrollable content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Status */}
            <View
              style={[styles.statusBadge, isCompleted && styles.completedBadge]}
            >
              <Text style={styles.statusText}>
                {isCompleted ? "✓ COMPLETED" : " STAKING"}
              </Text>
            </View>

            {/* Timer */}
            <View style={styles.timerContainer}>
              <Text style={styles.timerLabel}>
                {isCompleted ? "Completed" : "Time Remaining"}
              </Text>
              <Text style={styles.timerValue}>{formatTime(timeRemaining)}</Text>
            </View>

            {/* Progress */}
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${Math.min(progress, 100)}%` },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.min(progress, 100).toFixed(1)}%
            </Text>

            {/* Rewards */}
            <View style={styles.rewardContainer}>
              <Text style={styles.rewardLabel}>💰 Current Rewards</Text>
              <Text style={styles.rewardValue}>
                {currentReward.toFixed(10)} AOSX
              </Text>
            </View>

            {/* Details */}
            <View style={styles.calculationContainer}>
              <Text style={styles.calculationTitle}> Details</Text>

              <View style={styles.calculationBox}>
                <View style={styles.variableRow}>
                  <Text style={styles.variableLabel}>Principal:</Text>
                  <Text style={styles.variableValue}>
                    {stake.principal || 1} NFT
                  </Text>
                </View>

                <View style={styles.variableRow}>
                  <Text style={styles.variableLabel}>APY:</Text>
                  <Text style={styles.variableValue}>
                    {(stake.apy * 100).toFixed(0)}%
                  </Text>
                </View>

                <View style={styles.variableRow}>
                  <Text style={styles.variableLabel}>Duration:</Text>
                  <Text style={styles.variableValue}>
                    {stake.durationSec >= 86400
                      ? `${Math.floor(stake.durationSec / 86400)} days`
                      : `${Math.floor(stake.durationSec / 3600)} hours`}
                  </Text>
                </View>

                <View style={styles.variableRow}>
                  <Text style={styles.variableLabel}>Elapsed:</Text>
                  <Text style={styles.variableValue}>
                    {Math.floor(elapsedTime / 3600)}h{" "}
                    {Math.floor((elapsedTime % 3600) / 60)}m{" "}
                    {elapsedTime % 60}s
                  </Text>
                </View>
              </View>
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              {stake.claimed ? (
                <View style={styles.claimedButton}>
                  <Text style={styles.claimedButtonText}>✅ ALREADY CLAIMED</Text>
                </View>
              ) : isCompleted ? (
                <TouchableOpacity style={styles.claimButton} onPress={onClaim}>
                  <Text style={styles.claimButtonText}>🎁 CLAIM REWARDS</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.waitingButton}>
                  <Text style={styles.waitingButtonText}>
                     STAKING IN PROGRESS
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

};
