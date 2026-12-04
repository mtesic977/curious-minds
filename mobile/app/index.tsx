import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { LessonFeed } from "@/components/lesson-feed";
import { ScreenState } from "@/components/screen-state";
import { useApp } from "@/providers/app-provider";

export default function ForYouScreen() {
  const { lessons } = useApp();
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenState>
        <View style={styles.header}>
          <Text style={styles.logo}>✦ curious minds</Text>
          <Text style={styles.subtitle}>A fresh idea in a few seconds.</Text>
        </View>
        <LessonFeed lessons={lessons} />
      </ScreenState>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8faef" },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  logo: { color: "#173d2e", fontSize: 21, fontWeight: "800" },
  subtitle: { marginTop: 4, color: "#6b766d", fontSize: 13 },
});
