import { useState, useEffect } from 'react';
import { useAuth } from '../screens/WaxWallet/context/AuthContext';
import { getUserProfile } from '../services/profileApi';
import { battleService } from '../services/battleService';
import { getUserData } from '../screens/LoadingScreen/loginApi';

export interface UserStats {
  totalAttack: number;
  totalDefence: number;
  maxAttack: number;
  maxDefence: number;
  currentHealth: number;
  maxHealth: number;
  currentStamina: number;
  maxStamina: number;
}

export interface UserProfile {
  username: string;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  walletAddress: string;
  exp: number;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
}

export interface CombatStats {
  attack: number;
  defense: number;
  speed: number;
  critRate: number;
  critDamage: number;
  luck: number;
  matches: number;
}

export interface Performance {
  wins: number;
  losses: number;
  bestVictoryDamage: number;
}

export const useUserStats = () => {
  const { session, isAuthenticated } = useAuth();
  
  // All user data states - FIXED: Default values now match ProfileScreen (100% = 100/100)
  const [stats, setStats] = useState<UserStats>({
    totalAttack: 100,
    totalDefence: 100,
    maxAttack: 100,
    maxDefence: 100,
    currentHealth: 100, // FIXED: Was 55, now 100 to match ProfileScreen
    maxHealth: 100,
    currentStamina: 100,
    maxStamina: 100,
  });
  
  const [profile, setProfile] = useState<UserProfile>({
    username: 'Player',
    level: 1,
    currentXp: 0,
    nextLevelXp: 100,
    walletAddress: '',
    exp: 0,
    health: 100, // FIXED: Was 55, now 100 to match ProfileScreen
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
  });
  
  const [combatStats, setCombatStats] = useState<CombatStats>({
    attack: 100, // FIXED: Was 55, now 100 to match ProfileScreen
    defense: 100,
    speed: 50,
    critRate: 5,
    critDamage: 150,
    luck: 10,
    matches: 0,
  });
  
  const [performance, setPerformance] = useState<Performance>({
    wins: 0,
    losses: 0,
    bestVictoryDamage: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllUserData = async () => {
    if (__DEV__) {
      console.log('[useUserStats] 🚀 fetchAllUserData called - isAuthenticated:', isAuthenticated, 'accountName:', session?.accountName);
    }
    
    try {
      setLoading(true);
      setError(null);

      // First, get stored user data from login (for username fallback)
      if (__DEV__) {
        console.log('[useUserStats] 📂 Getting stored user data...');
      }
      const storedUserData = await getUserData();
      if (__DEV__) {
        console.log('[useUserStats] 📂 Stored user data:', storedUserData);
      }

      const walletId = session?.accountName || '';
      
      if (!isAuthenticated || !walletId) {
        console.log('[useUserStats] ❌ Not authenticated or no wallet ID');
        
        // Still update username from stored data if available
        if (storedUserData?.name) {
          console.log('[useUserStats] 📝 Updating username from stored data:', storedUserData.name);
          setProfile(prev => ({
            ...prev,
            username: storedUserData.name,
            walletAddress: walletId,
          }));
        }
        
        console.log('[useUserStats] ⏭️ Skipping API fetch - using default values');
        return;
      }

      console.log('[useUserStats] 🌐 Fetching data for wallet:', walletId);
      
      // Fetch from both APIs - Profile API for general data, Battle API for real-time health/stamina
      const [profileResponse, battlePlayerData] = await Promise.all([
        getUserProfile(walletId).catch(err => {
          console.log('[useUserStats] ⚠️ Profile API failed:', err.message);
          return null;
        }),
        battleService.getPlayerStats(walletId).catch(err => {
          console.log('[useUserStats] ⚠️ Battle API failed:', err.message);
          return null;
        })
      ]);
      
      // Use Profile API data if available, otherwise use defaults
      const profileData = profileResponse?.success ? profileResponse.data : null;
      
      if (profileData || battlePlayerData) {
        console.log('[useUserStats] ✅ Processing combined data...');
        
        // Prioritize Battle API for health/stamina (real-time values), Profile API for other data
        const realTimeHealth = battlePlayerData?.health ?? profileData?.profile?.health ?? 100;
        const realTimeMaxHealth = battlePlayerData?.maxHealth ?? profileData?.profile?.maxHealth ?? 100;
        const realTimeStamina = battlePlayerData?.stamina ?? profileData?.profile?.stamina ?? 100;
        const realTimeMaxStamina = battlePlayerData?.maxStamina ?? profileData?.profile?.maxStamina ?? 100;
        
        console.log('[useUserStats] 🔄 Using real-time values from Battle API:', {
          health: `${realTimeHealth}/${realTimeMaxHealth}`,
          stamina: `${realTimeStamina}/${realTimeMaxStamina}`,
          source: battlePlayerData ? 'Battle API' : 'Profile API fallback'
        });
        
        // Update profile data
        const newProfile: UserProfile = {
          username: profileData?.profile?.name || 
                   profileData?.profile?.username || 
                   battlePlayerData?.name ||
                   storedUserData?.name || 
                   session?.accountName?.slice(0, 8) + '...' || 
                   'Player',
          level: battlePlayerData?.level || profileData?.profile?.level || 1,
          currentXp: profileData?.profile?.currentXp || 0,
          nextLevelXp: profileData?.profile?.nextLevelXp || 100,
          walletAddress: profileData?.profile?.walletId || walletId,
          exp: profileData?.profile?.exp || 0,
          health: realTimeHealth, // REAL-TIME from Battle API
          maxHealth: realTimeMaxHealth, // REAL-TIME from Battle API
          stamina: realTimeStamina, // REAL-TIME from Battle API
          maxStamina: realTimeMaxStamina, // REAL-TIME from Battle API
        };
        
        // Update combat stats (prioritize Battle API if available)
        const newCombatStats: CombatStats = {
          attack: battlePlayerData?.attack || profileData?.combatStats?.attack || 100,
          defense: battlePlayerData?.defense || profileData?.combatStats?.defense || 100,
          speed: profileData?.combatStats?.speed || 50,
          critRate: profileData?.combatStats?.crit_rate || 5,
          critDamage: profileData?.combatStats?.crit_damage || 150,
          luck: profileData?.combatStats?.luck || 10,
          matches: profileData?.combatStats?.matches || 0,
        };
        
        // Update performance stats (from Battle API if available, otherwise Profile API)
        const newPerformance: Performance = {
          wins: battlePlayerData?.wins || profileData?.performance?.wins || 0,
          losses: battlePlayerData?.losses || profileData?.performance?.losses || 0,
          bestVictoryDamage: profileData?.performance?.best_victory_damage || 0,
        };
        
        // Update resource bar stats (for compatibility)
        const newStats: UserStats = {
          totalAttack: newCombatStats.attack,
          totalDefence: newCombatStats.defense,
          maxAttack: 100, // Not provided by API
          maxDefence: 100, // Not provided by API
          currentHealth: newProfile.health,
          maxHealth: newProfile.maxHealth,
          currentStamina: newProfile.stamina,
          maxStamina: newProfile.maxStamina,
        };
        
        console.log('[useUserStats] 🔄 Setting all new data...');
        setProfile(newProfile);
        setCombatStats(newCombatStats);
        setPerformance(newPerformance);
        setStats(newStats);

        console.log('[useUserStats] ✅ All data updated successfully:', {
          username: newProfile.username,
          level: newProfile.level,
          health: `${newProfile.health}/${newProfile.maxHealth} (${((newProfile.health/newProfile.maxHealth)*100).toFixed(1)}%)`,
          stamina: `${newProfile.stamina}/${newProfile.maxStamina} (${((newProfile.stamina/newProfile.maxStamina)*100).toFixed(1)}%)`,
          attack: newCombatStats.attack,
          defense: newCombatStats.defense,
          wins: newPerformance.wins,
          losses: newPerformance.losses,
          dataSource: battlePlayerData ? 'Battle API + Profile API' : 'Profile API only'
        });
        
      } else {
        console.error('[useUserStats] ❌ No valid data from either API');
        
        // Still update username from stored data if available
        if (storedUserData?.name) {
          console.log('[useUserStats] 📝 Updating username from stored data (APIs failed):', storedUserData.name);
          setProfile(prev => ({
            ...prev,
            username: storedUserData.name,
            walletAddress: walletId,
          }));
        }
        
        throw new Error('No valid data from Profile API or Battle API');
      }

    } catch (err) {
      console.error('[useUserStats] ❌ Error fetching user data:', err);
      console.error('[useUserStats] ❌ Error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        stack: err instanceof Error ? err.stack : 'No stack trace',
      });
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
      
      // Try to get stored user data as fallback
      try {
        const storedUserData = await getUserData();
        if (storedUserData?.name) {
          console.log('[useUserStats] 📝 Using stored username as fallback:', storedUserData.name);
          setProfile(prev => ({
            ...prev,
            username: storedUserData.name,
            walletAddress: session?.accountName || '',
          }));
        }
      } catch (fallbackErr) {
        console.error('[useUserStats] ❌ Fallback also failed:', fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch all user data when component mounts or authentication changes (OPTIMIZED - single effect)
  useEffect(() => {
    console.log('[useUserStats] 🔄 Effect triggered - isAuthenticated:', isAuthenticated, 'accountName:', session?.accountName);
    
    // Always fetch data, even if not authenticated (to get stored username)
    fetchAllUserData();
  }, [isAuthenticated, session?.accountName]);

  // Smart real-time updates: Every 2 minutes, stop when both health and stamina are 100%
  useEffect(() => {
    const walletId = session?.accountName;
    if (!walletId || !isAuthenticated) {
      return;
    }

    console.log('[useUserStats] ⏰ Starting optimized smart updates for:', walletId);
    
    const interval = setInterval(() => {
      // Use current state values via callback to avoid dependencies
      setStats(currentStats => {
        const healthPercent = (currentStats.currentHealth / currentStats.maxHealth) * 100;
        const staminaPercent = (currentStats.currentStamina / currentStats.maxStamina) * 100;
        const isFullyRecovered = healthPercent >= 100 && staminaPercent >= 100;
        
        if (isFullyRecovered) {
          if (__DEV__) {
            console.log('[useUserStats] 🛑 Fully recovered - skipping fetch to save battery & API calls');
          }
          return currentStats; // Return unchanged state
        }
        
        if (__DEV__) {
          console.log('[useUserStats] ⏰ Recovery in progress - fetching update');
          console.log('[useUserStats] 📊 Status:', {
            health: `${currentStats.currentHealth.toFixed(1)}/${currentStats.maxHealth} (${healthPercent.toFixed(1)}%)`,
            stamina: `${currentStats.currentStamina}/${currentStats.maxStamina} (${staminaPercent.toFixed(1)}%)`,
          });
        }
        
        // Trigger fetch without changing state here
        fetchAllUserData();
        return currentStats;
      });
    }, 120000); // Update every 2 minutes (120 seconds) - optimized for battery life
    
    return () => {
      console.log('[useUserStats] ⏰ Stopping optimized smart updates');
      clearInterval(interval);
    };
  }, [session?.accountName, isAuthenticated]); // Minimal dependencies

  // Calculate percentages for bars
  const healthPercentage = Math.max(0, Math.min(100, (stats.currentHealth / stats.maxHealth) * 100));
  const staminaPercentage = Math.max(0, Math.min(100, (stats.currentStamina / stats.maxStamina) * 100));

  return {
    // Resource bar data (for compatibility)
    stats,
    healthPercentage,
    staminaPercentage,
    
    // Complete user data
    profile,
    combatStats,
    performance,
    
    // State
    loading,
    error,
    
    // Actions
    refetch: fetchAllUserData,
  };
};