import React, { useState } from "react";
import { StyleSheet, ScrollView, View, Platform, Alert } from "react-native";
import {
  TextInput,
  Button,
  Text,
  Card,
  ActivityIndicator,
  Switch,
  ProgressBar,
} from "react-native-paper";
import axios from "axios";
import * as Speech from "expo-speech"; // 🔊 VOICE IMPORT

const API_URL = "http://127.0.0.1:5000/predict/upi";
const REPORT_URL = "http://127.0.0.1:5000/report/upi";

interface UPIForm {
  trans_datetime: string;
  category: string;
  card_number: string;
  dob: string;
  trans_amount: string;
  state: string;
  zip: string;
}

interface PredictionResult {
  fraud?: boolean;
  explanation?: string;
  error?: string;
  score?: number; // 0–1
  storyline?: string; // ✅ NEW
}

interface HistoryItem {
  id: number;
  amount: number;
  fraud: boolean;
  score?: number;
  time: string;
}

// 🔊 Only say: Fraud / Safe / Error
const buildVoiceTextFromResult = (data: PredictionResult): string => {
  if (data.error) {
    return `There was an error while processing this transaction. ${data.error}`;
  }

  if (data.fraud) {
    return "Alert. Fraud detected in this UPI transaction.";
  }

  return "This UPI transaction is safe and not fraudulent.";
};

const speakResult = (data: PredictionResult) => {
  const text = buildVoiceTextFromResult(data).trim();
  if (!text) return;

  Speech.stop();
  Speech.speak(text, {
    language: "en-IN",
    rate: 1.0,
    pitch: 1.0,
  });
};

export default function UPIFraudScreen() {
  const [form, setForm] = useState<UPIForm>({
    trans_datetime: "",
    category: "",
    card_number: "",
    dob: "",
    trans_amount: "",
    state: "",
    zip: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState(true);

  const handleInputChange = (name: keyof UPIForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setResult(null);

    try {
      const payload = {
        ...form,
        category: Number(form.category),
        trans_amount: Number(form.trans_amount),
        state: Number(form.state),
        zip: Number(form.zip),
      };

      const response = await axios.post<PredictionResult>(API_URL, payload, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      });

      const data = response.data;
      setResult(data);

      if (!data.error) {
        const score = typeof data.score === "number" ? data.score : undefined;
        const now = new Date();
        const time = now.toLocaleTimeString();

        const newItem: HistoryItem = {
          id: Date.now(),
          amount: Number(form.trans_amount) || 0,
          fraud: !!data.fraud,
          score,
          time,
        };

        setHistory((prev) => {
          const updated = [newItem, ...prev];
          return updated.slice(0, 5); // keep last 5
        });
      }

      // 🔊 Voice for success / fraud / safe
      speakResult(data);
    } catch (err: any) {
      const errorResult: PredictionResult = {
        error:
          err?.response?.data?.message ||
          "Network error. Cannot reach backend. Check URL, port, and server status.",
      };

      setResult(errorResult);
      // 🔊 Voice for error
      speakResult(errorResult);
    } finally {
      setLoading(false);
    }
  };

  // ✅ PDF REPORT (BACKEND GENERATED, WEB ONLY)
  const handleDownloadPdf = async () => {
    if (Platform.OS !== "web") {
      Alert.alert(
        "PDF Report",
        "PDF download is supported only in the web browser."
      );
      return;
    }

    try {
      const payload = {
        ...form,
        category: Number(form.category),
        trans_amount: Number(form.trans_amount),
        state: Number(form.state),
        zip: Number(form.zip),
      };

      const response = await axios.post(REPORT_URL, payload, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      // @ts-ignore
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `upi_fraud_report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // @ts-ignore
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("UPI PDF download error:", err);
      Alert.alert(
        "PDF Error",
        "Failed to download UPI report. Check that the backend is running."
      );
    }
  };

  const isDark = darkMode;
  const bgColor = isDark ? "#020617" : "#f3f4f6";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const textPrimary = isDark ? "#e5e7eb" : "#111827";
  const textSecondary = isDark ? "#9ca3af" : "#4b5563";

  const fraudScorePercent =
    result && typeof result.score === "number"
      ? Math.round(result.score * 100)
      : null;

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: bgColor }]}
    >
      {/* HEADER */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: textPrimary }]}>
            UPI Fraud Detection
          </Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>
            Deep Learning · Real-time risk scoring
          </Text>
        </View>

        {/* DARK MODE TOGGLE */}
        <View style={styles.toggleRow}>
          <Text style={{ color: textSecondary, fontSize: 12, marginRight: 4 }}>
            {isDark ? "Dark" : "Light"}
          </Text>
          <Switch value={darkMode} onValueChange={setDarkMode} />
        </View>
      </View>

      {/* INPUT CARD */}
      <Card style={[styles.card, { backgroundColor: cardBg }]}>
        <Card.Content>
          <Text style={[styles.cardTitle, { color: textPrimary }]}>
            Transaction Details
          </Text>
          <Text style={[styles.cardSubtitle, { color: textSecondary }]}>
            Enter UPI transaction attributes for fraud analysis.
          </Text>

          <TextInput
            label="Transaction Datetime (YYYY-MM-DD HH:MM:SS)"
            value={form.trans_datetime}
            onChangeText={(v) => handleInputChange("trans_datetime", v)}
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Category"
            value={form.category}
            onChangeText={(v) => handleInputChange("category", v)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="UPI / Card Number"
            value={form.card_number}
            onChangeText={(v) => handleInputChange("card_number", v)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Date of Birth (YYYY-MM-DD)"
            value={form.dob}
            onChangeText={(v) => handleInputChange("dob", v)}
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Transaction Amount (₹)"
            value={form.trans_amount}
            onChangeText={(v) => handleInputChange("trans_amount", v)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="State Code"
            value={form.state}
            onChangeText={(v) => handleInputChange("state", v)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="ZIP Code"
            value={form.zip}
            onChangeText={(v) => handleInputChange("zip", v)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />

          <Button
            mode="contained"
            onPress={handlePredict}
            style={styles.button}
            contentStyle={{ paddingVertical: 8 }}
            disabled={loading}
          >
            {loading ? "Analyzing…" : "Predict"}
          </Button>
        </Card.Content>
      </Card>

      {/* FRAUD PROBABILITY GAUGE */}
      {fraudScorePercent !== null && (
        <Card style={[styles.probCard, { backgroundColor: cardBg }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>
              Fraud Probability
            </Text>
            <Text style={[styles.probText, { color: textPrimary }]}>
              {fraudScorePercent}% risk
            </Text>
            <ProgressBar
              progress={fraudScorePercent / 100}
              style={styles.progressBar}
            />
            <Text style={{ color: textSecondary, fontSize: 11, marginTop: 4 }}>
              Higher percentage means higher likelihood that this transaction is
              fraudulent.
            </Text>
          </Card.Content>
        </Card>
      )}

      {/* RESULT CARD + STORYLINE + PDF BUTTON */}
      {loading && (
        <ActivityIndicator
          animating={true}
          size="large"
          style={styles.loader}
        />
      )}

      {result && (
        <Card style={[styles.resultCard, { backgroundColor: cardBg }]}>
          <Card.Content>
            {result.error ? (
              <>
                <Text style={{ color: "red", textAlign: "center" }}>
                  {result.error}
                </Text>
                <Text style={styles.voiceHint}>
                  🔊 Voice Alert: The error message is also spoken.
                </Text>
              </>
            ) : (
              <>
                <Text
                  style={[
                    styles.resultText,
                    {
                      color: result.fraud ? "#ef4444" : "#22c55e",
                    },
                  ]}
                >
                  {result.fraud ? "Fraud Detected ❌" : "Transaction Safe ✅"}
                </Text>

                {result.explanation && (
                  <Text
                    style={[
                      styles.explanationText,
                      { color: textSecondary, marginTop: 4 },
                    ]}
                  >
                    {result.explanation}
                  </Text>
                )}

                <Text style={styles.voiceHint}>
                  🔊 Smart Voice Alert: The system announces whether this UPI
                  transaction is fraud or safe.
                </Text>

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    ⚡ Gemini AI Explanation Engine
                  </Text>
                </View>

                {/* 🧾 TRANSACTION STORYLINE VIEW */}
                {result.storyline && (
                  <View style={styles.storyContainer}>
                    <Text
                      style={[styles.storyTitle, { color: textPrimary }]}
                    >
                      🧾 Transaction Storyline View
                    </Text>
                    <Text
                      style={[styles.storyText, { color: textSecondary }]}
                    >
                      {result.storyline}
                    </Text>
                  </View>
                )}

                {/* ✅ DOWNLOAD PDF REPORT BUTTON */}
                <Button
                  mode="outlined"
                  onPress={handleDownloadPdf}
                  style={{ marginTop: 16 }}
                  contentStyle={{ paddingVertical: 4 }}
                >
                  Download PDF Report
                </Button>
              </>
            )}
          </Card.Content>
        </Card>
      )}

      {/* HISTORY CARD */}
      {history.length > 0 && (
        <Card style={[styles.historyCard, { backgroundColor: cardBg }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>
              Recent Predictions
            </Text>

            {history.map((item) => (
              <View key={item.id} style={styles.historyRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyAmount, { color: textPrimary }]}>
                    ₹{item.amount.toFixed(2)}
                  </Text>
                  <Text
                    style={[styles.historyTime, { color: textSecondary }]}
                  >
                    {item.time}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: item.fraud ? "#ef4444" : "#22c55e",
                    }}
                  >
                    {item.fraud ? "FRAUD" : "SAFE"}
                  </Text>
                  {typeof item.score === "number" && (
                    <Text
                      style={{
                        fontSize: 11,
                        color: textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {Math.round(item.score * 100)}% risk
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2937",
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11,
    marginBottom: 10,
  },
  input: {
    marginBottom: 10,
    backgroundColor: "#ffffff",
  },
  button: {
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: "#4f46e5",
  },
  loader: {
    marginTop: 14,
  },
  probCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  probText: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
  },
  resultCard: {
    marginTop: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  resultText: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    textAlign: "center",
  },
  badge: {
    alignSelf: "center",
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#eef2ff",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4f46e5",
  },
  storyContainer: {
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: "rgba(148,163,184,0.6)",
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "left",
  },
  storyText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "left",
  },
  historyCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(148,163,184,0.4)",
  },
  historyAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
  historyTime: {
    fontSize: 11,
  },
  voiceHint: {
    marginTop: 8,
    fontSize: 11,
    fontStyle: "italic",
    textAlign: "center",
    opacity: 0.7,
  },
});

