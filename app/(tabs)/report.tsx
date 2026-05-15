import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, type DamageReport } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type DamageType = DamageReport["type"];

const DAMAGE_TYPES: { key: DamageType; label: string; icon: keyof typeof Feather.glyphMap; desc: string }[] = [
  { key: "crack", label: "Surface Crack", icon: "zap", desc: "Hairline or alligator cracks on road surface" },
  { key: "pothole", label: "Pothole", icon: "alert-circle", desc: "Deep holes causing vehicle damage" },
  { key: "waterlogging", label: "Water Logging", icon: "droplet", desc: "Standing water after rain, slippery road" },
  { key: "drain", label: "Drain Blocked", icon: "minus-circle", desc: "Clogged roadside drain or culvert" },
  { key: "other", label: "Other Damage", icon: "tool", desc: "Shoulder erosion, signage damage, etc." },
];

export default function ReportScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { roads, addReport } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRoadId, setSelectedRoadId] = useState<string>("");
  const [damageType, setDamageType] = useState<DamageType | "">("");
  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [roadSearch, setRoadSearch] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 + 20 : 60 + 20;

  const filteredRoads = roads.filter((r) =>
    r.name.toLowerCase().includes(roadSearch.toLowerCase()) ||
    r.talukaName.toLowerCase().includes(roadSearch.toLowerCase())
  );

  const selectedRoad = roads.find((r) => r.id === selectedRoadId);

  async function pickImage() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Camera access is needed to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.75,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.75,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function getLocation() {
    if (Platform.OS === "web") {
      if (!navigator.geolocation) {
        Alert.alert("Not Supported", "Geolocation is not available on this browser.");
        return;
      }
      setGettingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          setGettingLocation(false);
        },
        () => {
          Alert.alert("Location Error", "Could not get your location.");
          setGettingLocation(false);
        }
      );
      return;
    }
    setGettingLocation(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Location access is needed to pin damage location.");
      setGettingLocation(false);
      return;
    }
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation({ lat: loc.coords.latitude, lon: loc.coords.longitude });
    } catch {
      Alert.alert("Location Error", "Could not get your location. Try again.");
    } finally {
      setGettingLocation(false);
    }
  }

  async function handleSubmit() {
    if (!selectedRoadId || !damageType) return;
    setSubmitting(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await addReport({
      roadId: selectedRoadId,
      roadName: selectedRoad?.name ?? "",
      type: damageType as DamageType,
      description: description.trim(),
      photoUri,
      latitude: location?.lat ?? null,
      longitude: location?.lon ?? null,
    });
    setSubmitting(false);
    setSubmitted(true);
  }

  function resetForm() {
    setStep(1);
    setSelectedRoadId("");
    setDamageType("");
    setDescription("");
    setPhotoUri(null);
    setLocation(null);
    setRoadSearch("");
    setSubmitted(false);
  }

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.successContainer, { paddingTop: topPad + 40 }]}>
          <View style={[styles.successIcon, { backgroundColor: colors.successLight }]}>
            <Feather name="check" size={40} color={colors.success} />
          </View>
          <Text style={[styles.successTitle, { color: colors.cardForeground }]}>
            Report Submitted!
          </Text>
          <Text style={[styles.successDesc, { color: colors.mutedForeground }]}>
            Your damage report has been recorded. The local authority and contractor will be notified. Thank you for being a Road Auditor!
          </Text>
          <Text style={[styles.refId, { color: colors.mutedForeground }]}>
            Timestamp: {new Date().toLocaleString()}
          </Text>
          <Pressable
            onPress={resetForm}
            style={[styles.newReportBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.newReportText, { color: colors.primaryForeground }]}>
              Submit Another Report
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: topPad + 12 }]}>
        <Text style={[styles.title, { color: colors.cardForeground }]}>
          Report Damage
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Be a Road Auditor — report before it worsens
        </Text>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={styles.stepRow}>
              <View
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      s < step ? colors.success : s === step ? colors.primary : colors.border,
                    width: s === step ? 28 : 8,
                  },
                ]}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.body}>
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.cardForeground }]}>
              Step 1 of 3 · Select Road
            </Text>
            <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="search" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.searchInput, { color: colors.cardForeground }]}
                placeholder="Search road name or taluka..."
                placeholderTextColor={colors.mutedForeground}
                value={roadSearch}
                onChangeText={setRoadSearch}
              />
            </View>
            {filteredRoads.map((road) => (
              <Pressable
                key={road.id}
                onPress={() => {
                  setSelectedRoadId(road.id);
                  Haptics.selectionAsync();
                }}
                style={({ pressed }) => [
                  styles.roadOption,
                  {
                    backgroundColor:
                      selectedRoadId === road.id
                        ? colors.secondary
                        : colors.card,
                    borderColor:
                      selectedRoadId === road.id ? colors.primary : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={styles.roadOptionInner}>
                  <Text style={[styles.roadOptionName, { color: colors.cardForeground }]} numberOfLines={2}>
                    {road.name}
                  </Text>
                  <Text style={[styles.roadOptionMeta, { color: colors.mutedForeground }]}>
                    {road.talukaName} · {road.length} km
                  </Text>
                </View>
                {selectedRoadId === road.id && (
                  <Feather name="check-circle" size={20} color={colors.primary} />
                )}
              </Pressable>
            ))}
            <Pressable
              onPress={() => selectedRoadId && setStep(2)}
              style={[
                styles.nextBtn,
                {
                  backgroundColor: selectedRoadId ? colors.primary : colors.border,
                },
              ]}
              disabled={!selectedRoadId}
            >
              <Text style={[styles.nextBtnText, { color: selectedRoadId ? "#FFF" : colors.mutedForeground }]}>
                Next: Select Damage Type
              </Text>
              <Feather name="arrow-right" size={18} color={selectedRoadId ? "#FFF" : colors.mutedForeground} />
            </Pressable>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.cardForeground }]}>
              Step 2 of 3 · Select Damage Type
            </Text>
            <View style={[styles.selectedRoadPill, { backgroundColor: colors.secondary }]}>
              <Feather name="map-pin" size={12} color={colors.primary} />
              <Text style={[styles.selectedRoadText, { color: colors.primary }]} numberOfLines={1}>
                {selectedRoad?.name}
              </Text>
            </View>
            {DAMAGE_TYPES.map((dt) => (
              <Pressable
                key={dt.key}
                onPress={() => {
                  setDamageType(dt.key);
                  Haptics.selectionAsync();
                }}
                style={({ pressed }) => [
                  styles.damageOption,
                  {
                    backgroundColor: damageType === dt.key ? colors.secondary : colors.card,
                    borderColor: damageType === dt.key ? colors.primary : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={[styles.damageIconBox, { backgroundColor: damageType === dt.key ? colors.primary : colors.background }]}>
                  <Feather name={dt.icon} size={18} color={damageType === dt.key ? "#FFF" : colors.mutedForeground} />
                </View>
                <View style={styles.damageTextBox}>
                  <Text style={[styles.damageLabel, { color: colors.cardForeground }]}>{dt.label}</Text>
                  <Text style={[styles.damageDesc, { color: colors.mutedForeground }]}>{dt.desc}</Text>
                </View>
                {damageType === dt.key && (
                  <Feather name="check-circle" size={20} color={colors.primary} />
                )}
              </Pressable>
            ))}
            <View style={styles.navRow}>
              <Pressable onPress={() => setStep(1)} style={[styles.backBtn, { borderColor: colors.border }]}>
                <Feather name="arrow-left" size={18} color={colors.mutedForeground} />
                <Text style={[styles.backBtnText, { color: colors.mutedForeground }]}>Back</Text>
              </Pressable>
              <Pressable
                onPress={() => damageType && setStep(3)}
                style={[styles.nextBtnSmall, { backgroundColor: damageType ? colors.primary : colors.border, flex: 1 }]}
                disabled={!damageType}
              >
                <Text style={[styles.nextBtnText, { color: damageType ? "#FFF" : colors.mutedForeground }]}>
                  Next: Add Details
                </Text>
                <Feather name="arrow-right" size={18} color={damageType ? "#FFF" : colors.mutedForeground} />
              </Pressable>
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.cardForeground }]}>
              Step 3 of 3 · Add Details
            </Text>
            <View style={styles.summaryRow}>
              <View style={[styles.selectedRoadPill, { backgroundColor: colors.secondary, flex: 1 }]}>
                <Feather name="map-pin" size={12} color={colors.primary} />
                <Text style={[styles.selectedRoadText, { color: colors.primary }]} numberOfLines={1}>
                  {selectedRoad?.name}
                </Text>
              </View>
              <View style={[styles.selectedRoadPill, { backgroundColor: colors.warningLight }]}>
                <Text style={[styles.selectedRoadText, { color: "#92400E" }]}>
                  {DAMAGE_TYPES.find((d) => d.key === damageType)?.label}
                </Text>
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.cardForeground }]}>
              Description <Text style={{ color: colors.mutedForeground }}>(optional)</Text>
            </Text>
            <TextInput
              style={[
                styles.textarea,
                { backgroundColor: colors.card, borderColor: colors.border, color: colors.cardForeground },
              ]}
              placeholder="Describe the damage: location, extent, vehicles affected..."
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Text style={[styles.fieldLabel, { color: colors.cardForeground }]}>
              Photo <Text style={{ color: colors.mutedForeground }}>(optional)</Text>
            </Text>
            {photoUri ? (
              <View style={styles.photoPreviewBox}>
                <Image source={{ uri: photoUri }} style={styles.photoPreview} contentFit="cover" />
                <Pressable
                  onPress={() => setPhotoUri(null)}
                  style={[styles.removePhotoBtn, { backgroundColor: colors.danger }]}
                >
                  <Feather name="x" size={14} color="#FFF" />
                </Pressable>
              </View>
            ) : (
              <View style={styles.photoRow}>
                <Pressable
                  onPress={pickImage}
                  style={[styles.photoBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Feather name="camera" size={20} color={colors.primary} />
                  <Text style={[styles.photoBtnText, { color: colors.primary }]}>Take Photo</Text>
                </Pressable>
                <Pressable
                  onPress={pickFromGallery}
                  style={[styles.photoBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Feather name="image" size={20} color={colors.primary} />
                  <Text style={[styles.photoBtnText, { color: colors.primary }]}>Gallery</Text>
                </Pressable>
              </View>
            )}

            <Text style={[styles.fieldLabel, { color: colors.cardForeground }]}>
              GPS Location
            </Text>
            {location ? (
              <View style={[styles.locationPill, { backgroundColor: colors.successLight, borderColor: colors.success }]}>
                <Feather name="map-pin" size={14} color={colors.success} />
                <Text style={[styles.locationText, { color: "#065F46" }]}>
                  {location.lat.toFixed(5)}, {location.lon.toFixed(5)}
                </Text>
                <Pressable onPress={() => setLocation(null)}>
                  <Feather name="x" size={14} color="#065F46" />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={getLocation}
                style={[styles.locationBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Feather name="navigation" size={18} color={colors.primary} />
                )}
                <Text style={[styles.locationBtnText, { color: colors.primary }]}>
                  {gettingLocation ? "Getting location..." : "Auto-capture GPS location"}
                </Text>
              </Pressable>
            )}

            <View style={[styles.timestampNote, { backgroundColor: colors.secondary }]}>
              <Feather name="clock" size={13} color={colors.primary} />
              <Text style={[styles.timestampText, { color: colors.primary }]}>
                Report will be timestamped: {new Date().toLocaleString()}
              </Text>
            </View>

            <View style={styles.navRow}>
              <Pressable onPress={() => setStep(2)} style={[styles.backBtn, { borderColor: colors.border }]}>
                <Feather name="arrow-left" size={18} color={colors.mutedForeground} />
                <Text style={[styles.backBtnText, { color: colors.mutedForeground }]}>Back</Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                style={[styles.submitBtn, { backgroundColor: colors.primary, flex: 1 }]}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Feather name="send" size={18} color="#FFF" />
                    <Text style={styles.submitBtnText}>Submit Report</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 4,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  stepIndicator: { flexDirection: "row", gap: 4, marginTop: 8, alignItems: "center" },
  stepRow: { alignItems: "center" },
  stepDot: { height: 8, borderRadius: 4 },
  body: { padding: 16 },
  stepContent: { gap: 12 },
  stepLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  searchBar: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", padding: 0 },
  roadOption: { borderRadius: 12, borderWidth: 1.5, padding: 14, flexDirection: "row", alignItems: "center" },
  roadOptionInner: { flex: 1 },
  roadOptionName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  roadOptionMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  nextBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 14, paddingVertical: 14, gap: 8, marginTop: 8 },
  nextBtnSmall: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 14, paddingVertical: 14, gap: 8 },
  nextBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  selectedRoadPill: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, gap: 6, alignSelf: "flex-start" },
  selectedRoadText: { fontSize: 12, fontFamily: "Inter_500Medium", flexShrink: 1 },
  damageOption: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 12 },
  damageIconBox: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  damageTextBox: { flex: 1 },
  damageLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  damageDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  navRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  backBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1, gap: 6 },
  backBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  summaryRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  textarea: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 80 },
  photoRow: { flexDirection: "row", gap: 10 },
  photoBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 16, gap: 8 },
  photoBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  photoPreviewBox: { position: "relative" },
  photoPreview: { width: "100%", height: 200, borderRadius: 12 },
  removePhotoBtn: { position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  locationBtn: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  locationBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  locationPill: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  locationText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  timestampNote: { flexDirection: "row", alignItems: "center", borderRadius: 10, padding: 12, gap: 8 },
  timestampText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 14, paddingVertical: 14, gap: 8 },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  successContainer: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 16 },
  successIcon: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  successDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  refId: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  newReportBtn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, marginTop: 12 },
  newReportText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
