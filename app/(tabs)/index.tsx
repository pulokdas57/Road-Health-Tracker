import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RoadCard } from "@/components/RoadCard";
import { StatCard } from "@/components/StatCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const DAMAGE_LABELS: Record<string, string> = {
  crack: "Crack",
  pothole: "Pothole",
  waterlogging: "Water Logging",
  drain: "Drain Blocked",
  other: "Other",
};

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { roads, reports } = useApp();

  const stats = useMemo(() => {
    const total = roads.length;
    const healthy = roads.filter((r) => r.healthScore >= 75).length;
    const critical = roads.filter((r) => r.healthScore < 25).length;
    const avgHealth = Math.round(
      roads.reduce((s, r) => s + r.healthScore, 0) / roads.length
    );
    const thisMonth = reports.filter(() => {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      return true;
    }).length;
    return { total, healthy, critical, avgHealth, thisMonth: reports.length };
  }, [roads, reports]);

  const criticalRoads = useMemo(
    () =>
      roads
        .filter((r) => r.healthScore < 50)
        .sort((a, b) => a.healthScore - b.healthScore)
        .slice(0, 3),
    [roads]
  );

  const recentReports = useMemo(
    () =>
      [...reports]
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, 5),
    [reports]
  );

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 + 20 : 60 + 20;

  function timeAgo(ts: string) {
    const diff = Date.now() - new Date(ts).getTime();
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return "Just now";
  }

  const getTypeColor = (type: string) => {
    if (type === "waterlogging") return colors.primary;
    if (type === "pothole") return colors.danger;
    if (type === "crack") return colors.warning;
    if (type === "drain") return "#8B5CF6";
    return colors.mutedForeground;
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={["#1B6B45", "#2D9768"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Namma Raste Health</Text>
            <Text style={styles.subtitle}>Karnataka Rural Roads Monitor</Text>
          </View>
          <Pressable
            onPress={() => router.push("/road/road_001")}
            style={styles.headerIconBtn}
          >
            <Feather name="bell" size={20} color="rgba(255,255,255,0.8)" />
          </Pressable>
        </View>

        <View style={styles.avgHealthCard}>
          <Text style={styles.avgLabel}>Average Taluka Health</Text>
          <View style={styles.avgRow}>
            <Text style={styles.avgScore}>{stats.avgHealth}</Text>
            <Text style={styles.avgMax}>/100</Text>
          </View>
          <View style={styles.avgBarBg}>
            <View
              style={[
                styles.avgBarFill,
                { width: `${stats.avgHealth}%` as `${number}%` },
              ]}
            />
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.statsGrid}>
          <StatCard
            label="Total Roads"
            value={stats.total}
            icon="map"
            color={colors.primary}
            bgColor={colors.secondary}
          />
          <StatCard
            label="Healthy"
            value={stats.healthy}
            icon="check-circle"
            color="#065F46"
            bgColor={colors.successLight}
          />
        </View>
        <View style={[styles.statsGrid, { marginTop: 10 }]}>
          <StatCard
            label="Critical"
            value={stats.critical}
            icon="alert-triangle"
            color="#991B1B"
            bgColor={colors.dangerLight}
          />
          <StatCard
            label="Reports"
            value={stats.thisMonth}
            icon="file-text"
            color="#92400E"
            bgColor={colors.warningLight}
          />
        </View>

        {criticalRoads.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View
                  style={[
                    styles.sectionDot,
                    { backgroundColor: colors.danger },
                  ]}
                />
                <Text
                  style={[styles.sectionTitle, { color: colors.cardForeground }]}
                >
                  Needs Attention
                </Text>
              </View>
              <Pressable onPress={() => router.push("/(tabs)/roads")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  See all
                </Text>
              </Pressable>
            </View>
            <View style={{ gap: 10 }}>
              {criticalRoads.map((road) => (
                <RoadCard key={road.id} road={road} />
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View
                style={[
                  styles.sectionDot,
                  { backgroundColor: colors.primary },
                ]}
              />
              <Text
                style={[styles.sectionTitle, { color: colors.cardForeground }]}
              >
                Recent Reports
              </Text>
            </View>
            <Pressable onPress={() => router.push("/(tabs)/report")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>
                + New
              </Text>
            </Pressable>
          </View>
          <View
            style={[
              styles.reportsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {recentReports.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather name="check-circle" size={28} color={colors.success} />
                <Text
                  style={[
                    styles.emptyText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  No reports yet. Roads are clean!
                </Text>
              </View>
            ) : (
              recentReports.map((report, index) => (
                <View key={report.id}>
                  <Pressable
                    onPress={() => router.push(`/road/${report.roadId}`)}
                    style={({ pressed }) => [
                      styles.reportItem,
                      { opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <View
                      style={[
                        styles.reportTypeDot,
                        { backgroundColor: getTypeColor(report.type) },
                      ]}
                    />
                    <View style={styles.reportInfo}>
                      <Text
                        style={[
                          styles.reportRoad,
                          { color: colors.cardForeground },
                        ]}
                        numberOfLines={1}
                      >
                        {report.roadName}
                      </Text>
                      <Text
                        style={[
                          styles.reportType,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        {DAMAGE_LABELS[report.type]} · {timeAgo(report.timestamp)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor:
                            report.status === "resolved"
                              ? colors.successLight
                              : report.status === "reviewed"
                                ? colors.warningLight
                                : colors.secondary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              report.status === "resolved"
                                ? "#065F46"
                                : report.status === "reviewed"
                                  ? "#92400E"
                                  : colors.primary,
                          },
                        ]}
                      >
                        {report.status}
                      </Text>
                    </View>
                  </Pressable>
                  {index < recentReports.length - 1 && (
                    <View
                      style={[styles.divider, { backgroundColor: colors.border }]}
                    />
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  avgHealthCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  avgLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.8)",
  },
  avgRow: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  avgScore: {
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  avgMax: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  avgBarBg: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  avgBarFill: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  body: { padding: 16, gap: 0 },
  statsGrid: { flexDirection: "row", gap: 10 },
  section: { marginTop: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  reportsCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  emptyState: {
    alignItems: "center",
    padding: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  reportItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  reportTypeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  reportInfo: { flex: 1 },
  reportRoad: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  reportType: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  divider: { height: 1, marginLeft: 36 },
});
