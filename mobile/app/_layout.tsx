import { Tabs } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "@/providers/app-provider";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: "#173d2e",
            tabBarInactiveTintColor: "#7a857d",
            tabBarStyle: {
              minHeight: 68,
              paddingTop: 7,
              backgroundColor: "#f8faef",
              borderTopColor: "#dfe5da",
            },
          }}
        >
          <Tabs.Screen name="index" options={{ title: "For you" }} />
          <Tabs.Screen name="discover" options={{ title: "Discover" }} />
          <Tabs.Screen name="saved" options={{ title: "Saved" }} />
          <Tabs.Screen name="liked" options={{ title: "Liked" }} />
          <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        </Tabs>
      </AppProvider>
    </SafeAreaProvider>
  );
}
