import { useMemo, useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { lessonCategories, type LessonCategory } from "@curious-minds/shared";
import { LessonFeed } from "@/components/lesson-feed";
import { ScreenState } from "@/components/screen-state";
import { useApp } from "@/providers/app-provider";

export default function DiscoverScreen() {
  const { lessons } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LessonCategory | "All">("All");
  const filtered = useMemo(() => lessons.filter((lesson) => {
    if (category !== "All" && lesson.category !== category) return false;
    const normalized = query.trim().toLocaleLowerCase();
    return !normalized || [
      lesson.title,
      lesson.summary,
      lesson.takeaway,
      lesson.source,
      lesson.category,
    ].some((value) => value.toLocaleLowerCase().includes(normalized));
  }), [category, lessons, query]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScreenState>
        <View style={styles.header}>
          <Text style={styles.title}>Discover</Text>
          <TextInput
            accessibilityLabel="Search lessons"
            value={query}
            onChangeText={setQuery}
            placeholder="Search ideas"
            style={styles.search}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
            {(["All", ...lessonCategories] as const).map((item) => (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.category, item === category && styles.categoryActive]}
              >
                <Text style={[styles.categoryText, item === category && styles.categoryTextActive]}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <LessonFeed
          lessons={filtered}
          emptyTitle="No ideas match"
          emptyText="Try a different search or category."
        />
      </ScreenState>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8faef" },
  header: { paddingHorizontal: 16, paddingTop: 12 },
  title: { color: "#152019", fontSize: 30, fontWeight: "800" },
  search: {
    marginTop: 14,
    minHeight: 46,
    paddingHorizontal: 16,
    borderColor: "#d5ded2",
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: "#fff",
    fontSize: 15,
  },
  categories: { marginTop: 12, marginBottom: 4 },
  category: {
    marginRight: 8,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderColor: "#d5ded2",
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryActive: { borderColor: "#173d2e", backgroundColor: "#173d2e" },
  categoryText: { color: "#5c665e", fontSize: 12, fontWeight: "700" },
  categoryTextActive: { color: "#fff" },
});
