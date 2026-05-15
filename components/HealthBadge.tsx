import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
}

export function HealthBadge({ score, label, size = "md" }: Props) {
  const colors = useColors();

  const getBgColor = () => {
    if (score >= 75) return colors.successLight;
    if (score >= 50) return colors.warningLight;
    if (score >= 25) return "#FED7AA";
    return colors.dangerLight;
  };

  const getTextColor = () => {
    if (score >= 75) return "#065F46";
    if (score >= 50) return "#92400E";
    if (score >= 25) return "#9A3412";
    return "#991B1B";
  };

  const getDotColor = () => {
    if (score >= 75) return colors.success;
    if (score >= 50) return colors.warning;
    if (score >= 25) return "#F97316";
    return colors.danger;
  };

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  return (
    <View style={[styles.badge, { backgroundColor: getBgColor() }]}>
      <View
        style={[
          styles.dot,
          {
            backgroundColor: getDotColor(),
            width: isSmall ? 6 : 8,
            height: isSmall ? 6 : 8,
          },
        ]}
      />
      <Text
        style={[
          styles.text,
          {
            color: getTextColor(),
            fontSize: isSmall ? 11 : isLarge ? 14 : 12,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function HealthBar({ score }: { score: number }) {
  const colors = useColors();

  const getBarColor = () => {
    if (score >= 75) return colors.success;
    if (score >= 50) return colors.warning;
    if (score >= 25) return "#F97316";
    return colors.danger;
  };

  return (
    <View style={styles.barContainer}>
      <View style={[styles.barBg, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.barFill,
            {
              width: `${score}%` as `${number}%`,
              backgroundColor: getBarColor(),
            },
          ]}
        />
      </View>
      <Text style={[styles.scoreText, { color: getBarColor() }]}>
        {score}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  dot: {
    borderRadius: 4,
  },
  text: {
    fontFamily: "Inter_600SemiBold",
  },
  barContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  scoreText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    minWidth: 28,
    textAlign: "right",
  },
});
