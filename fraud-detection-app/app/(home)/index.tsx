import React from "react";
import { StyleSheet, View, ScrollView, TouchableOpacity } from "react-native";
import { Text, Card } from "react-native-paper";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function HomeScreen() {
  const router = useRouter();

  const goToCredit = () => router.push("/(home)/credit-card");
  const goToUPI = () => router.push("/(home)/upi");

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>Fraud Shield X</Text>
          <Text style={styles.appSubtitle}>
            Unified Dashboard · Explainable AI for Fraud Detection
          </Text>
        </View>

        {/* FEATURE TILES */}
        <View style={styles.row}>

          {/* CREDIT CARD TILE */}
          <TouchableOpacity style={styles.tileWrapper} onPress={goToCredit}>
            <Card style={styles.tileCard}>
              <Card.Content style={styles.tileContent}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons
                    name="credit-card-chip-outline"
                    size={34}
                    color="#e5e7eb"
                  />
                </View>

                <Text style={styles.tileTitle}>Credit Card Fraud</Text>
                <Text style={styles.tileSubtitle}>
                  PCA + Random Forest based fraud detection.
                </Text>

                <Text style={styles.tileCTA}>Open →</Text>
              </Card.Content>
            </Card>
          </TouchableOpacity>

          {/* UPI TILE */}
          <TouchableOpacity style={styles.tileWrapper} onPress={goToUPI}>
            <Card style={styles.tileCard}>
              <Card.Content style={styles.tileContent}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons
                    name="cellphone-nfc"
                    size={34}
                    color="#e5e7eb"
                  />
                </View>

                <Text style={styles.tileTitle}>UPI / Online Fraud</Text>
                <Text style={styles.tileSubtitle}>
                  Deep Learning + Rule-based explanations.
                </Text>

                <Text style={styles.tileCTA}>Open →</Text>
              </Card.Content>
            </Card>
          </TouchableOpacity>

        </View>

        {/* PROJECT INFO CARD */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.infoTitle}>Project Overview</Text>
            <Text style={styles.infoText}>
              This application detects fraud using:
            </Text>

            <View style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <Text style={styles.bulletText}>
                Credit card fraud detection (PCA + Random Forest)
              </Text>
            </View>

            <View style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <Text style={styles.bulletText}>
                UPI fraud detection (Deep Learning)
              </Text>
            </View>

            <View style={styles.powerBadge}>
              <Text style={styles.powerBadgeText}>
                ⚡ Powered by Gemini AI · Hybrid ML Engine
              </Text>
            </View>

          </Card.Content>
        </Card>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#020617",
  },
  screen: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 18,
    alignItems: "center",
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#c7d2fe",
  },
  appSubtitle: {
    fontSize: 13,
    color: "#93c5fd",
    marginTop: 4,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },
  tileWrapper: {
    flex: 1,
  },

  // ⭐ SAME COLORS FOR BOTH TILES
  tileCard: {
    backgroundColor: "#1e1b4b", // deep violet
    borderRadius: 20,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#312e81", // darker violet border
  },

  tileContent: {
    alignItems: "flex-start",
  },

  // ⭐ SAME ICON STYLE FOR BOTH
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: "#4f46e5", // violet
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  tileTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#e5e7eb",
    marginBottom: 4,
  },
  tileSubtitle: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 10,
  },
  tileCTA: {
    fontSize: 12,
    fontWeight: "700",
    color: "#bfdbfe",
  },

  infoCard: {
    backgroundColor: "#020617",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
    elevation: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#e5e7eb",
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: "#9ca3af",
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  bulletDot: {
    color: "#93c5fd",
    marginRight: 6,
    fontSize: 14,
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    color: "#9ca3af",
  },

  powerBadge: {
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignSelf: "center",
    backgroundColor: "#eef2ff",
    borderWidth: 1,
    borderColor: "#6366f1",
  },
  powerBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4f46e5",
  },
});

