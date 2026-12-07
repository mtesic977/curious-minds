import { Tabs } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "@/providers/app-provider";
import { MobileTabBar } from "@/components/mobile-tab-bar";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              height: 72,
              paddingBottom: 0,
              backgroundColor: "transparent",
              borderTopWidth: 0,
            },
          }}
          tabBar={(props) => <MobileTabBar {...props} />}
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
