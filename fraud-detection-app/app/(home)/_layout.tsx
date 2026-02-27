import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right", // smooth slide animation
        gestureEnabled: true,
        animationDuration: 350,
      }}
    >
      <Stack.Screen name="index" />

      <Stack.Screen
        name="credit-card"
        options={{
          headerShown: true,
          title: "Credit Card Fraud Detection",
          animation: "fade_from_bottom", // smooth fade-up animation
          headerStyle: { backgroundColor: "#020617" },
          headerTintColor: "#c7d2fe",
        }}
      />

      <Stack.Screen
        name="upi"
        options={{
          headerShown: true,
          title: "UPI Fraud Detection",
          animation: "fade_from_bottom",
          headerStyle: { backgroundColor: "#020617" },
          headerTintColor: "#c7d2fe",
        }}
      />
    </Stack>
  );
}
