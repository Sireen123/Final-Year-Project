import { View, Text, StyleSheet, Image, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/sign-in");
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.root}>

      {/* LOGO CIRCLE */}
      <View style={styles.logoWrapper}>
        <View style={styles.logoMask}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logoImage}
          />
        </View>
      </View>

      {/* TITLE */}
      <Text style={styles.title}>Fraud Shield X</Text>
      <Text style={styles.subtitle}>AI Powered Fraud Detection System</Text>

      {/* LOADING */}
      <ActivityIndicator
        size="large"
        color="#a5b4fc"
        style={{ marginTop: 24 }}
      />

      {/* FOOTER */}
      <Text style={styles.footer}>⚡ Powered by Gemini AI</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#020617",
  },

  // Outer circle
  logoWrapper: {
    width: 140,
    height: 140,
    borderRadius: 140 / 2,
    backgroundColor: "#1e1b4b",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
    overflow: "hidden", // IMPORTANT
    elevation: 10,
  },

  // Mask to crop the image into a circle
  logoMask: {
    width: "100%",
    height: "100%",
    borderRadius: 140 / 2,
    overflow: "hidden", // IMPORTANT
  },

  // Logo image styling
  logoImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover", // IMPORTANT
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#c7d2fe",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: "#93c5fd",
    textAlign: "center",
    paddingHorizontal: 40,
  },

  footer: {
    position: "absolute",
    bottom: 40,
    color: "#a5b4fc",
    fontSize: 13,
  },
});



