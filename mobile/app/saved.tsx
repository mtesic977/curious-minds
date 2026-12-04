import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { LessonFeed } from "@/components/lesson-feed";
import { ScreenState } from "@/components/screen-state";
import { useApp } from "@/providers/app-provider";

export default function SavedScreen() {
  const { lessons, saved } = useApp();
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenState>
        <View style={styles.header}>
          <Text style={styles.title}>Saved ideas</Text>
          <Text style={styles.subtitle}>{saved.size} saved</Text>
        </View>
        <LessonFeed
          lessons={lessons.filter((lesson) => saved.has(lesson.id))}
          emptyTitle="No saved lessons yet"
          emptyText="Bookmark an idea and it will appear here."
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
