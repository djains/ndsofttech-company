import { Image } from "react-native";
import { CLOUDINARY_URLS } from "../../constants/cloudinary";

// Preload helper
export const preloadRewardsAssets = async () => {
  try {
    const urls = [
      CLOUDINARY_URLS.REWARDS.BG_IMAGE,
      CLOUDINARY_URLS.REWARDS.DAILY_REWARDS,
      CLOUDINARY_URLS.REWARDS.FREE_REWARD_FRAME,
      CLOUDINARY_URLS.REWARDS.PREMIUM_REWARD_FRAME,
      CLOUDINARY_URLS.REWARDS.FREE_REWARD_BOX,
      CLOUDINARY_URLS.REWARDS.PREMIUM_REWARD_BOX,
      CLOUDINARY_URLS.REWARDS.FREE,
      CLOUDINARY_URLS.REWARDS.PREMIUM,
      CLOUDINARY_URLS.REWARDS.XBUTTON,
    ].filter(Boolean);

    await Promise.all(urls.map((u) => Image.prefetch(u)));
  } catch (err) {
    // non-fatal — prefetch failing shouldn't break UI
    console.warn("[Rewards] preload error:", err);
  }
};

// Days labels
export const DAYS_LABELS = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"];
