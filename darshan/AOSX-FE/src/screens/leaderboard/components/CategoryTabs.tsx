/**
 * CATEGORY TABS COMPONENT
 * 
 * Renders the tab selector for switching between leaderboard categories.
 * Tabs are dynamically generated from TABS array in leaderboardAssets.ts
 * 
 * Features:
 * - Visual feedback for selected tab
 * - Accessibility support
 * - Touch-friendly with hitSlop
 * - Memoized for performance
 * 
 * To add a new tab:
 * 1. Add to TABS array in leaderboardAssets.ts
 * 2. Component will automatically render it
 */

import React from 'react';
import { View, Text, TouchableOpacity, ImageBackground } from 'react-native';
import { CategoryTabsProps } from '../../../types/leaderboard';
import { TABS, LEADERBOARD_ASSETS } from '../../../services/leaderboardAssets';
import { styles } from '../../../styles/leaderboard.styles';

const CategoryTabs = React.memo<CategoryTabsProps>(({ selectedCategory, onChangeCategory }) => {
  return (
    <ImageBackground
      source={{ uri: LEADERBOARD_ASSETS.CLOUDINARY.LEADERBOARD.CATEGORY_FRAME }}
      style={styles.categoryContainer}
      resizeMode="stretch"
    >
      {/* Map through TABS array to render each tab button */}
      {TABS.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          onPress={() => onChangeCategory(tab.key)}
          activeOpacity={0.5} // Visual feedback on press
          delayPressIn={0} // Instant response
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Larger touch area
          style={[
            styles.categoryItem,
            // Apply selected style if this tab is active
            selectedCategory === tab.key && styles.categoryItemSelected,
          ]}
          // Accessibility props for screen readers
          accessible
          accessibilityRole="tab"
          accessibilityLabel={`${tab.label} category`}
          accessibilityState={{ selected: selectedCategory === tab.key }}
        >
          <Text
            style={[
              styles.categoryText,
              // Apply selected text style if this tab is active
              selectedCategory === tab.key && styles.categoryTextSelected,
            ]}
            allowFontScaling={false} // Prevent text scaling for consistent UI
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ImageBackground>
  );
});

// Display name for React DevTools
CategoryTabs.displayName = 'CategoryTabs';

export default CategoryTabs;
