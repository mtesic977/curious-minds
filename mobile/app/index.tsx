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
        </View>
        <LessonFeed lessons={lessons} />
      </ScreenState>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8faef" },
  header: { paddingHorizontal: 16, paddingTop: 7, paddingBottom: 2 },
  logo: { color: "#173d2e", fontSize: 18, fontWeight: "800" },
});
