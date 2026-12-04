import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import type { Lesson } from "@curious-minds/shared";
import { LessonCard } from "@/components/lesson-card";
import { useApp } from "@/providers/app-provider";

type LessonFeedProps = {
  lessons: Lesson[];
  emptyTitle?: string;
  emptyText?: string;
};

export function LessonFeed({
  lessons,
  emptyTitle = "No lessons found",
  emptyText = "Try another category or search.",
}: LessonFeedProps) {
  const { liked, saved, refreshing, refresh, toggleInteraction } = useApp();

  if (!lessons.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>✦</Text>
        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
        <Text style={styles.emptyText}>{emptyText}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={lessons}
      keyExtractor={(lesson) => String(lesson.id)}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
      renderItem={({ item }) => (
        <LessonCard
          lesson={item}
          liked={liked.has(item.id)}
          saved={saved.has(item.id)}
          onLike={() => void toggleInteraction(item.id, "liked")}
          onSave={() => void toggleInteraction(item.id, "saved")}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 6,
    paddingBottom: 24,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyIcon: {
    color: "#315b43",
    fontSize: 44,
  },
  emptyTitle: {
    marginTop: 15,
    color: "#152019",
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyText: {
    maxWidth: 320,
    marginTop: 9,
    color: "#5c665e",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
