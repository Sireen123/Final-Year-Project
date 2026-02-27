import React, { useState } from "react";
import { ScrollView, StyleSheet, View, Platform, Alert } from "react-native";
import {
  Text,
  TextInput,
  Button,
  Card,
  ActivityIndicator,
  Switch,
  ProgressBar,
} from "react-native-paper";
import axios from "axios";
import * as Speech from "expo-speech"; // 🔊 VOICE IMPORT

const API_URL = "http://127.0.0.1:5000/predict/creditcard";
const REPORT_URL = "http://127.0.0.1:5000/report/creditcard";

// allow string indexing for the form
type CreditForm = {
  [key: string]: string;
};

interface PredictionResult {
  fraud?: boolean;
  explanation?: string;
  error?: string;
  score?: number; // 0–1 from backend
  storyline?: string; // storyline from backend (includes solution)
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
  // If there is an error, read that out
  if (data.error) {
    return `There was an error while processing this transaction. ${data.error}`;
  }

  // Only say fraud or safe
  if (data.fraud) {
    return "Alert. Fraud detected in this transaction.";
  }

  return "This transaction is safe and not fraudulent.";
};

// 🔊 Speak using expo-speech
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

export default function CreditCardFraudScreen() {
  const [form, setForm] = useState<CreditForm>({
    V1: "",
    V2: "",
    V3: "",
    V4: "",
    V5: "",
    V6: "",
    V7: "",
    V8: "",
    V9: "",
    V10: "",
    V11: "",
    V12: "",
    V13: "",
    V14: "",
    V15: "",
    V16: "",
    V17: "",
    V18: "",
    V19: "",
    V20: "",
    V21: "",
    V22: "",
    V23: "",
    V24: "",
    V25: "",
    V26: "",
    V27: "",
    V28: "",
    Amount: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState(true);

  const handleInputChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setResult(null);

    try {
      const payload: any = {};
      Object.keys(form).forEach((key) => {
        payload[key] = Number(form[key] || 0);
      });

      const response = await axios.post<PredictionResult>(API_URL, payload, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      });

      const data = response.data;
      setResult(data);

      if (!data.error) {
        const amount = Number(form.Amount) || 0;
        const now = new Date();
        const time = now.toLocaleTimeString();

        const newItem: HistoryItem = {
          id: Date.now(),
          amount,
          fraud: !!data.fraud,
          score: typeof data.score === "number" ? data.score : undefined,
          time,
        };

        setHistory((prev) => {
          const updated = [newItem, ...prev];
          return updated.slice(0, 5); // keep last 5
        });

        // 🔊 Auto voice for successful result
        speakResult(data);
      } else {
        // 🔊 Voice for error
        speakResult(data);
      }
    } catch (err: any) {
      console.error("Prediction error:", err);

      const errorResult: PredictionResult = {
        error:
          err?.response?.data?.message ||
          "Network or server error. Please try again.",
      };

      setResult(errorResult);
      // 🔊 Speak error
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
      const payload: any = {};
      Object.keys(form).forEach((key) => {
        payload[key] = Number(form[key] || 0);
      });

      const response = await axios.post(REPORT_URL, payload, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      // @ts-ignore
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `credit_fraud_report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // @ts-ignore
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF download error:", err);
      Alert.alert(
        "PDF Error",
        "Failed to download report. Check that the backend is running."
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
            Credit Card Fraud Detection
          </Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>
            PCA + Random Forest · Hybrid Rules + ML
          </Text>
        </View>

        {/* DARK / LIGHT TOGGLE */}
        <View style={styles.toggleRow}>
          <Text style={{ color: textSecondary, fontSize: 12, marginRight: 4 }}>
            {isDark ? "Dark" : "Light"}
          </Text>
          <Switch value={darkMode} onValueChange={setDarkMode} />
        </View>
      </View>

      {/* INPUT CARD */}
      <Card style={[styles.cardForm, { backgroundColor: cardBg }]}>
        <Card.Content>
          <Text style={[styles.cardTitle, { color: textPrimary }]}>
            Transaction Features (V1–V28 + Amount)
          </Text>
          <Text style={[styles.cardSubtitle, { color: textSecondary }]}>
            Enter PCA-transformed features from the credit card dataset.
          </Text>

          {Object.keys(form).map((key) => (
            <TextInput
              key={key}
              label={key}
              value={form[key]}
              onChangeText={(value) => handleInputChange(key, value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
          ))}

          <Button
            mode="contained"
            onPress={handlePredict}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 8 }}
          >
            {loading ? "Predicting…" : "Predict"}
          </Button>
        </Card.Content>
      </Card>

      {/* LOADER */}
      {loading && (
        <ActivityIndicator
          size="large"
          color="#a5b4fc"
          style={{ marginTop: 18 }}
        />
      )}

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
              This probability is estimated from the Random Forest classifier’s
              fraud class confidence.
            </Text>
          </Card.Content>
        </Card>
      )}

      {/* RESULT + EXPLANATION + STORYLINE + PDF BUTTON */}
      {result && (
        <Card style={[styles.resultCard, { backgroundColor: cardBg }]}>
          <Card.Content>
            {result.error ? (
              <>
                <Text style={styles.errorText}>{result.error}</Text>
                <Text style={styles.voiceHint}>
                  🔊 Voice Alert: The error message is also spoken.
                </Text>
              </>
            ) : (
              <>
                <Text
                  style={[
                    styles.resultStatus,
                    { color: result.fraud ? "#ef4444" : "#22c55e" },
                  ]}
                >
                  {result.fraud ? "Fraud Detected ❌" : "Transaction Safe ✅"}
                </Text>

                {result.explanation && (
                  <Text
                    style={[
                      styles.explanation,
                      { color: textSecondary, marginTop: 4 },
                    ]}
                  >
                    {result.explanation}
                  </Text>
                )}

                <Text style={styles.voiceHint}>
                  🔊 Smart Voice Alert: The system announces whether the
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
                  <Text
                    style={[styles.historyAmount, { color: textPrimary }]}
                  >
                    ₹{item.amount.toFixed(2)}
                  </Text>
                  <Text style={[styles.historyTime, { color: textSecondary }]}>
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
  cardForm: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2937",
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
  probCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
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
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  resultStatus: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  explanation: {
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
  errorText: {
    color: "red",
    textAlign: "center",
  },
  voiceHint: {
    marginTop: 8,
    fontSize: 11,
    fontStyle: "italic",
    textAlign: "center",
    opacity: 0.7,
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
});


