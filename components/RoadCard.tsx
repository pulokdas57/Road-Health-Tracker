import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { HealthBadge, HealthBar } from "./HealthBadge";
import { useColors } from "@/hooks/useColors";
import type { RoadWithHealth } from "@/context/AppContext";

interface Props {
  road: RoadWithHealth;
  showBar?: boolean;
}

export function RoadCard({ road, showBar = true }: Props) {
  const colors = useColors();

  return (
    <Pressable
      onPress={() => router.push(`/road/${road.id}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.nameBlock}>
          <Text
            style={[styles.name, { color: colors.cardForeground }]}
            numberOfLines={2}
          >
            {road.name}
          </Text>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {road.talukaName} · {road.districtName} · {road.length} km
          </Text>
        </View>
        <HealthBadge
          score={road.healthScore}
          label={road.healthLabel}
          size="sm"
        />
      </View>

      {showBar && (
        <View style={styles.barRow}>
          <HealthBar score={road.healthScore} />
        </View>
      )}

      <View style={styles.bottomRow}>
        <View style={styles.infoItem}>
          <Feather name="user" size={12} color={colors.mutedForeground} />
          <Text
            style={[styles.infoText, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {road.contractorName}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Feather
            name="alert-circle"
            size={12}
            color={
              road.recentReports.length > 0
                ? colors.warning
                : colors.mutedForeground
            }
          />
          <Text
            style={[
              styles.infoText,
              {
                color:
                  road.recentReports.length > 0
                    ? colors.warning
                    : colors.mutedForeground,
              },
            ]}
          >
            {road.recentReports.length} report
            {road.recentReports.length !== 1 ? "s" : ""} this month
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  nameBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  barRow: {
    paddingVertical: 2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  infoText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
});
