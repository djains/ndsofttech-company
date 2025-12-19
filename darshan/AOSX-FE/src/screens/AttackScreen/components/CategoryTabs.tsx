import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { styles } from "../AttackScreen.styles";

interface CategoryTabsProps {
  nftCategories: any;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  nftCategories,
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <View style={styles.categoryTabs}>
      {Object.keys(nftCategories).map((category) => (
        <TouchableOpacity
          key={category}
          style={[
            styles.categoryTab,
            activeCategory === category && styles.categoryTabActive,
          ]}
          onPress={() => onSelectCategory(category)}
        >
          <Text
            style={[
              styles.categoryTabText,
              activeCategory === category && styles.categoryTabTextActive,
            ]}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
