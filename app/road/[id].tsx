import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HealthBadge, HealthBar } from "@/components/HealthBadge";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const DAMAGE_LABELS: Record<string, string> = {
  crack: "Surface Crack",
  pothole: "Pothole",
  waterlogging: "Water Logging",
  drain: "Drain Blocked",
  other: "Other",
};

const TYPE_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  crack: "zap",
  pothole: "alert-circle",
  waterlogging: "droplet",
  drain: "minus-circle",
  other: "tool",
};

export default function RoadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getRoadById, getReportsForRoad } = useApp();

  const road = getRoadById(id ?? "");
  const allReports = getReportsForRoad(id ?? "");

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 20 : insets.bottom + 20;

  const reportsByType = useMemo(() => {
    const counts: Record<string, number> = {};
    allReports.forEach((r) => {
      counts[r.type] = (counts[r.type] ?? 0) + 1;
    });
    return counts;
  }, [allReports]);

  const recentReports = useMemo(
    () =>
      [...allReports].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [allReports]
  );

  function timeAgo(ts: string) {
    const diff = Date.now() - new Date(ts).getTime();
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000);
    if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    return "Just now";
  }

  const warrantyStatus = () => {
    if (!road) return null;
    const end = new Date(road.warrantyEnd);
    const now = new Date();
    const expired = end < now;
    const diffMonths =
      (end.getFullYear() - now.getFullYear()) * 12 +
      (end.getMonth() - now.getMonth());
    return {
      label: expired
        ? "Warranty Expired"
        : `Warranty valid until ${end.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`,
      color: expired ? colors.danger : diffMonths < 6 ? colors.warning : colors.success,
      expired,
    };
  };

  const ws = warrantyStatus();

  function callContractor() {
    if (!road) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const phone = road.contractorPhone.replace(/\s/g, "");
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert("Cannot Call", "Phone dialer is not available.");
    });
  }

  if (!road) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={22} color={colors.cardForeground} />
        </Pressable>
        <View style={styles.notFound}>
          <Feather name="alert-triangle" size={40} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>
            Road not found
          </Text>
        </View>
      </View>
    );
  }

  const getHealthBgColor = () => {
    if (road.healthScore >= 75) return "#1B6B45";
    if (road.healthScore >= 50) return "#92400E";
    if (road.healthScore >= 25) return "#9A3412";
    return "#991B1B";
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.heroHeader,
          { backgroundColor: getHealthBgColor(), paddingTop: topPad + 8 },
        ]}
      >
        <View style={styles.headerNav}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/report")}
            style={[styles.reportBtn]}
          >
            <Feather name="camera" size={16} color="#FFFFFF" />
            <Text style={styles.reportBtnText}>Report</Text>
          </Pressable>
        </View>

        <View style={styles.heroContent}>
          <Text style={styles.roadName}>{road.name}</Text>
          <Text style={styles.roadMeta}>
            {road.talukaName} · {road.districtName} · {road.length} km
          </Text>
          <Text style={styles.pmgsyCode}>{road.pmgsyCode}</Text>
        </View>

        <View style={styles.healthCard}>
          <View style={styles.healthRow}>
            <View>
              <Text style={styles.healthLabel}>Road Health Score</Text>
              <View style={styles.healthScoreRow}>
                <Text style={styles.healthScore}>{road.healthScore}</Text>
                <Text style={styles.healthMax}>/100</Text>
              </View>
            </View>
            <HealthBadge
              score={road.healthScore}
              label={road.healthLabel}
              size="lg"
            />
          </View>
          <HealthBar score={road.healthScore} />
          <Text style={styles.healthNote}>
            Based on {road.recentReports.length} report
            {road.recentReports.length !== 1 ? "s" : ""} in the last 30 days
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.cardForeground }]}>
            Contractor Information
          </Text>
          <View style={styles.contractorRow}>
            <View
              style={[
                styles.contractorAvatar,
                { backgroundColor: colors.secondary },
              ]}
            >
              <Feather name="user" size={22} color={colors.primary} />
            </View>
            <View style={styles.contractorInfo}>
              <Text
                style={[styles.contractorName, { color: colors.cardForeground }]}
              >
                {road.contractorName}
              </Text>
              <Text
                style={[
                  styles.contractorCompany,
                  { color: colors.mutedForeground },
                ]}
                numberOfLines={2}
              >
                {road.contractorCompany}
              </Text>
            </View>
          </View>

          <View style={styles.detailRows}>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
                Built in
              </Text>
              <Text style={[styles.detailValue, { color: colors.cardForeground }]}>
                {road.buildYear}
              </Text>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <Feather name="shield" size={14} color={ws?.color ?? colors.mutedForeground} />
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
                Warranty
              </Text>
              <Text
                style={[styles.detailValue, { color: ws?.color ?? colors.cardForeground }]}
              >
                {ws?.label}
              </Text>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
                Warranty Period
              </Text>
              <Text style={[styles.detailValue, { color: colors.cardForeground }]}>
                {new Date(road.warrantyStart).toLocaleDateString("en-IN")} –{" "}
                {new Date(road.warrantyEnd).toLocaleDateString("en-IN")}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={callContractor}
            style={[styles.callBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="phone" size={16} color="#FFFFFF" />
            <Text style={styles.callBtnText}>Call Contractor</Text>
            <Text style={styles.callPhone}>{road.contractorPhone}</Text>
          </Pressable>
        </View>

        {Object.keys(reportsByType).length > 0 && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.cardForeground }]}>
              Damage Breakdown
            </Text>
            <View style={styles.damageGrid}>
              {Object.entries(reportsByType).map(([type, count]) => (
                <View
                  key={type}
                  style={[
                    styles.damageChip,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <Feather
                    name={TYPE_ICONS[type] ?? "alert-circle"}
                    size={14}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.damageChipLabel, { color: colors.mutedForeground }]}
                  >
                    {DAMAGE_LABELS[type]}
                  </Text>
                  <Text
                    style={[
                      styles.damageChipCount,
                      { color: colors.cardForeground },
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardTitleRow}>
            <Text style={[styles.cardTitle, { color: colors.cardForeground }]}>
              Maintenance Log
            </Text>
            <Text style={[styles.cardCount, { color: colors.mutedForeground }]}>
              {allReports.length} total
            </Text>
          </View>

          {recentReports.length === 0 ? (
            <View style={styles.emptyLog}>
              <Feather
                name="check-circle"
                size={28}
                color={colors.success}
              />
              <Text
                style={[styles.emptyLogText, { color: colors.mutedForeground }]}
              >
                No damage reported. Road is in great condition!
              </Text>
            </View>
          ) : (
            recentReports.map((report, index) => (
              <View key={report.id}>
                <View style={styles.logItem}>
                  <View
                    style={[
                      styles.logIconBox,
                      { backgroundColor: colors.secondary },
                    ]}
                  >
                    <Feather
                      name={TYPE_ICONS[report.type] ?? "alert-circle"}
                      size={14}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.logInfo}>
                    <View style={styles.logTopRow}>
                      <Text
                        style={[
                          styles.logType,
                          { color: colors.cardForeground },
                        ]}
                      >
                        {DAMAGE_LABELS[report.type]}
                      </Text>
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
                    </View>
                    {report.description.length > 0 && (
                      <Text
                        style={[
                          styles.logDesc,
                          { color: colors.mutedForeground },
                        ]}
                        numberOfLines={2}
                      >
                        {report.description}
                      </Text>
                    )}
                    <View style={styles.logMeta}>
                      <Feather
                        name="clock"
                        size={11}
                        color={colors.mutedForeground}
                      />
                      <Text
                        style={[
                          styles.logTime,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        {timeAgo(report.timestamp)} ·{" "}
                        {new Date(report.timestamp).toLocaleDateString("en-IN")}
                      </Text>
                      {report.latitude && (
                        <>
                          <Feather
                            name="map-pin"
                            size={11}
                            color={colors.mutedForeground}
                          />
                          <Text
                            style={[
                              styles.logTime,
                              { color: colors.mutedForeground },
                            ]}
                          >
                            GPS tagged
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
                {index < recentReports.length - 1 && (
                  <View
                    style={[
                      styles.logDivider,
                      { backgroundColor: colors.border },
                    ]}
                  />
                )}
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroHeader: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: { padding: 16 },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
    gap: 6,
  },
  reportBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  heroContent: { gap: 4, marginBottom: 16 },
  roadName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    lineHeight: 26,
  },
  roadMeta: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  pmgsyCode: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.5)",
    marginTop: 2,
  },
  healthCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  healthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  healthLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.75)",
  },
  healthScoreRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  healthScore: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  healthMax: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
  },
  healthNote: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  body: { padding: 16, gap: 14 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  contractorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  contractorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  contractorInfo: { flex: 1 },
  contractorName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  contractorCompany: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  detailRows: { gap: 0 },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  detailLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "right",
    flex: 1,
  },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 8,
  },
  callBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    flex: 1,
  },
  callPhone: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  damageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  damageChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 6,
  },
  damageChipLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  damageChipCount: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  emptyLog: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  emptyLogText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  logItem: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
  },
  logIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  logInfo: { flex: 1, gap: 4 },
  logTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logType: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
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
  logDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  logMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  logTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  logDivider: {
    height: 1,
    marginLeft: 44,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
});
