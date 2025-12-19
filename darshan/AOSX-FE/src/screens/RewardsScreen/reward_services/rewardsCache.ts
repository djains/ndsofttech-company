import AsyncStorage from '@react-native-async-storage/async-storage';
import { RewardsResponse } from '../services/rewardsApi';

const REWARDS_CACHE_KEY = '@rewards_cache';
const CACHE_EXPIRY_KEY = '@rewards_cache_expiry';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache - Database is the source of truth

// Global in-memory cache for instant access (persists across screen switches)
// Using a class to ensure singleton behavior
class MemoryCacheStore {
  private static instance: MemoryCacheStore;
  public data: RewardsResponse | null = null;
  public timestamp: number = 0;

  private constructor() {}

  public static getInstance(): MemoryCacheStore {
    if (!MemoryCacheStore.instance) {
      MemoryCacheStore.instance = new MemoryCacheStore();
    }
    return MemoryCacheStore.instance;
  }
}

const memoryCacheStore = MemoryCacheStore.getInstance();

export const RewardsCache = {
  // Save rewards data to cache (both memory and AsyncStorage)
  async saveRewards(data: RewardsResponse): Promise<void> {
    try {
      const now = Date.now();
      
      // Save to global memory cache for instant access
      memoryCacheStore.data = data;
      memoryCacheStore.timestamp = now;
      
      // Save to AsyncStorage for persistence
      await AsyncStorage.multiSet([
        [REWARDS_CACHE_KEY, JSON.stringify(data)],
        [CACHE_EXPIRY_KEY, now.toString()]
      ]);
      
      console.log('💾 Rewards cached successfully (memory + storage)');
    } catch (error) {
      console.error('Error saving rewards to cache:', error);
    }
  },

  // Get rewards data from cache (checks memory first, then AsyncStorage)
  async getRewards(): Promise<RewardsResponse | null> {
    try {
      const now = Date.now();
      
      // Check global memory cache first (instant access)
      if (memoryCacheStore.data && (now - memoryCacheStore.timestamp) <= CACHE_DURATION) {
        console.log('⚡ Using memory cache (instant) - Age:', Math.round((now - memoryCacheStore.timestamp) / 1000), 'seconds');
        return memoryCacheStore.data;
      }
      
      console.log('🔍 Memory cache miss, checking AsyncStorage...');
      
      // Check AsyncStorage if memory cache is invalid
      const [[, cachedData], [, expiryTime]] = await AsyncStorage.multiGet([
        REWARDS_CACHE_KEY,
        CACHE_EXPIRY_KEY
      ]);

      if (!cachedData || !expiryTime) {
        console.log('❌ No cache found in AsyncStorage');
        return null;
      }

      // Check if cache is expired
      const cacheTime = parseInt(expiryTime, 10);
      
      if (now - cacheTime > CACHE_DURATION) {
        // Cache expired, clear it
        console.log('⏰ Cache expired - Age:', Math.round((now - cacheTime) / 1000), 'seconds');
        await this.clearCache();
        return null;
      }

      // Restore to memory cache
      const data = JSON.parse(cachedData);
      memoryCacheStore.data = data;
      memoryCacheStore.timestamp = cacheTime;
      
      console.log('💿 Using AsyncStorage cache - Restored to memory');
      return data;
    } catch (error) {
      console.error('Error getting rewards from cache:', error);
      return null;
    }
  },

  // Clear rewards cache (both memory and AsyncStorage)
  async clearCache(): Promise<void> {
    try {
      // Clear global memory cache
      memoryCacheStore.data = null;
      memoryCacheStore.timestamp = 0;
      
      // Clear AsyncStorage
      await AsyncStorage.multiRemove([REWARDS_CACHE_KEY, CACHE_EXPIRY_KEY]);
      
      console.log('🗑️ Cache cleared (memory + storage)');
    } catch (error) {
      console.error('Error clearing rewards cache:', error);
    }
  },

  // Check if cache exists and is valid
  async isCacheValid(): Promise<boolean> {
    try {
      const expiryTime = await AsyncStorage.getItem(CACHE_EXPIRY_KEY);
      if (!expiryTime) return false;

      const now = Date.now();
      const cacheTime = parseInt(expiryTime, 10);
      
      return (now - cacheTime) <= CACHE_DURATION;
    } catch (error) {
      return false;
    }
  },

  // Invalidate cache (force refresh on next load)
  async invalidateCache(): Promise<void> {
    await this.clearCache();
  }
};
