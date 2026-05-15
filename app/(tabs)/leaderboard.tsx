import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HealthBadge } from "@/components/HealthBadge";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const MEDAL_COLORS = ["#F59E0B", "#94A3B8", "#CD7F32"];
const MEDAL_LABELS = ["1st", "2nd", "3rd"];

export default function LeaderboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { roads } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const sorted = useMemo(
    () => [...roads].sort((a, b) => b.healthScore - a.healthScore),
    [roads]
  );

  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  const getWarrantyStatus = (warrantyEnd: string) => {
    const end = new Date(warrantyEnd);
    const now = new Date();
    const diffMonths =
      (end.getFullYear() - now.getFullYear()) * 12 +
      (end.getMonth() - now.getMonth());
    if (diffMonths < 0) return { label: "Expired", color: colors.danger };
    if (diffMonths < 6) return { label: `${diffMonths}m left`, color: colors.warning };
    return { label: `${Math.round(diffMonths / 12)}y left`, color: colors.success };
  };

  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      data={rest}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
      ListHeaderComponent={
        <>
          <LinearGradient
            colors={["#1B6B45", "#2D9768"]}
            style={[styles.header, { paddingTop: topPad + 16 }]}
          >
            <Text style={styles.headerTitle}>Best Maintained Roads</Text>
            <Text style={styles.headerSub}>
              Success Map · Karnataka Taluka Network
            </Text>
          </LinearGradient>

          <View style={styles.podium}>
            {top3.map((road, i) => {
              const ws = getWarrantyStatus(road.warrantyEnd);
              return (
                <Pressable
                  key={road.id}
                  onPress={() => router.push(`/road/${road.id}`)}
                  style={({ pressed }) => [
                    styles.podiumCard,
                    i === 0 && styles.podiumFirst,
                    {
                      backgroundColor: colors.card,
                      borderColor: i === 0 ? MEDAL_COLORS[0] : colors.border,
                      borderWidth: i === 0 ? 2 : 1,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.medalBadge,
                      { backgroundColor: MEDAL_COLORS[i] ?? colors.border },
                    ]}
                  >
                    <Text style={styles.medalText}>{MEDAL_LABELS[i]}</Text>
                  </View>
                  {i === 0 && (
                    <Text style={styles.crownIcon}>🏆</Text>
                  )}
                  <Text
                    style={[
                      styles.podiumScore,
                      { color: MEDAL_COLORS[i] ?? colors.primary },
                    ]}
                  >
                    {road.healthScore}
                  </Text>
                  <Text
                    style={[styles.podiumName, { color: colors.cardForeground }]}
                    numberOfLines={2}
                  >
                    {road.name}
                  </Text>
                  <Text
                    style={[styles.podiumMeta, { color: colors.mutedForeground }]}
                  >
                    {road.talukaName}
                  </Text>
                  <View
                    style={[
                      styles.warrantyChip,
                      { backgroundColor: ws.color + "20" },
                    ]}
                  >
                    <Text style={[styles.warrantyText, { color: ws.color }]}>
                      Warranty: {ws.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {rest.length > 0 && (
            <View style={styles.restHeader}>
              <Text style={[styles.restTitle, { color: colors.cardForeground }]}>
                All Roads Ranked
              </Text>
            </View>
          )}
        </>
      }
      renderItem={({ item, index }) => {
        const ws = getWarrantyStatus(item.warrantyEnd);
        const rank = index + 4;
        return (
          <Pressable
            onPress={() => router.push(`/road/${item.id}`)}
            style={({ pressed }) => [
              styles.rankRow,
              {
                backgroundColor: colors.card,
                borderBottomColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.rankNum, { color: colors.mutedForeground }]}>
              {rank}
            </Text>
            <View style={styles.rankInfo}>
              <Text
                style={[styles.rankName, { color: colors.cardForeground }]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <Text
                style={[styles.rankMeta, { color: colors.mutedForeground }]}
              >
                {item.talukaName} · {item.length} km · Warranty {ws.label}
              </Text>
            </View>
            <HealthBadge
              score={item.healthScore}
              label={`${item.healthScore}`}
              size="sm"
            />
            <Feather
              name="chevron-right"
              size={16}
              color={colors.mutedForeground}
            />
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
    textAlign: "center",
  },
  podium: {
    flexDirection: "row",
    padding: 16,
    gap: 10,
    alignItems: "flex-start",
  },
  podiumCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    gap: 6,
    position: "relative",
  },
  podiumFirst: {
    paddingTop: 20,
  },
  medalBadge: {
    position: "absolute",
    top: -10,
    left: "50%",
    marginLeft: -18,
    width: 36,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  medalText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  crownIcon: {
    fontSize: 20,
    marginTop: 4,
  },
  podiumScore: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  podiumName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 16,
  },
  podiumMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  warrantyChip: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 2,
  },
  warrantyText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  restHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  restTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  rankNum: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    width: 26,
    textAlign: "center",
  },
  rankInfo: { flex: 1 },
  rankName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  rankMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
