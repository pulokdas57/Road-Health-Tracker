import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RoadCard } from "@/components/RoadCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "healthy" | "fair" | "poor" | "critical";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "healthy", label: "Healthy" },
  { key: "fair", label: "Fair" },
  { key: "poor", label: "Poor" },
  { key: "critical", label: "Critical" },
];

export default function RoadsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { roads } = useApp();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const filtered = useMemo(() => {
    let result = roads;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.talukaName.toLowerCase().includes(q) ||
          r.districtName.toLowerCase().includes(q) ||
          r.contractorName.toLowerCase().includes(q)
      );
    }
    if (filter === "healthy") result = result.filter((r) => r.healthScore >= 75);
    else if (filter === "fair")
      result = result.filter((r) => r.healthScore >= 50 && r.healthScore < 75);
    else if (filter === "poor")
      result = result.filter((r) => r.healthScore >= 25 && r.healthScore < 50);
    else if (filter === "critical")
      result = result.filter((r) => r.healthScore < 25);
    return result;
  }, [roads, search, filter]);

  const getFilterColor = (key: Filter) => {
    if (filter !== key) return null;
    if (key === "healthy") return { bg: colors.successLight, text: "#065F46" };
    if (key === "fair") return { bg: colors.warningLight, text: "#92400E" };
    if (key === "poor") return { bg: "#FED7AA", text: "#9A3412" };
    if (key === "critical") return { bg: colors.dangerLight, text: "#991B1B" };
    return { bg: colors.primary, text: "#FFFFFF" };
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: topPad + 12,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.cardForeground }]}>
          Road Directory
        </Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {filtered.length} road{filtered.length !== 1 ? "s" : ""}
        </Text>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.cardForeground }]}
            placeholder="Search by road, taluka, contractor..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      <View
        style={[
          styles.filterRow,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const fc = getFilterColor(f.key);
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? (fc?.bg ?? colors.primary)
                    : colors.background,
                  borderColor: active
                    ? "transparent"
                    : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: active
                      ? (fc?.text ?? "#FFFFFF")
                      : colors.mutedForeground,
                  },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <RoadCard road={item} />}
        scrollEnabled={filtered.length > 0}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="map" size={40} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.cardForeground }]}>
              No roads found
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Try a different search or filter
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  count: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginTop: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: {
    padding: 16,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
