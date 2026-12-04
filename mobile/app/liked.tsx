import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { LessonFeed } from "@/components/lesson-feed";
import { ScreenState } from "@/components/screen-state";
import { useApp } from "@/providers/app-provider";

export default function LikedScreen() {
  const { lessons, liked } = useApp();
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenState>
        <View style={styles.header}>
          <Text style={styles.title}>Liked ideas</Text>
          <Text style={styles.subtitle}>{liked.size} liked</Text>
        </View>
        <LessonFeed
          lessons={lessons.filter((lesson) => liked.has(lesson.id))}
          emptyTitle="No liked lessons yet"
          emptyText="Like an idea and it will appear here."
        />
      </ScreenState>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8faef" },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  title: { color: "#152019", fontSize: 30, fontWeight: "800" },
  subtitle: { marginTop: 3, color: "#657168" },
});
