import React, { useState } from "react";
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Text, TextInput, Button, Card } from "react-native-paper";
import { useRouter } from "expo-router";

export default function SignInScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignIn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/(home)"); // go to dashboard
    }, 800);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <Text style={styles.appTitle}>Fraud Shield X</Text>
        <Text style={styles.appSubtitle}>
          Sign in to access fraud detection modules
        </Text>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Sign in</Text>
            <Text style={styles.cardSubtitle}>
              Use your credentials to continue.
            </Text>

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              style={styles.input}
              outlineStyle={styles.inputOutline}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              style={styles.input}
              outlineStyle={styles.inputOutline}
              secureTextEntry
            />

            <Button
              mode="contained"
              style={styles.button}
              contentStyle={styles.buttonContent}
              onPress={onSignIn}
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </Card.Content>
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Final Year Project · Explainable AI
          </Text>
          <View style={styles.powerBadge}>
            <Text style={styles.powerBadgeText}>⚡ Powered by Gemini AI</Text>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#020617",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#c7d2fe",
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 13,
    color: "#93c5fd",
    textAlign: "center",
    marginBottom: 26,
  },
  card: {
    width: "100%",
    backgroundColor: "#020617",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
    elevation: 6,
    paddingVertical: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#e5e7eb",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 14,
  },
  input: {
    marginBottom: 14,
    backgroundColor: "#ffffff",
  },
  inputOutline: {
    borderRadius: 12,
    borderColor: "#6366f1",
    borderWidth: 1.4,
  },
  button: {
    marginTop: 4,
    borderRadius: 14,
    backgroundColor: "#4f46e5",
  },
  buttonContent: {
    paddingVertical: 8,
  },
  footer: {
    marginTop: 24,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 8,
  },
  powerBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#eef2ff",
    borderWidth: 1,
    borderColor: "#6366f1",
  },
  powerBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4f46e5",
    letterSpacing: 0.3,
  },
});


