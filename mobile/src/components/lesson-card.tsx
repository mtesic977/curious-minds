import { Linking, Pressable, Share, StyleSheet, Text, View } from "react-native";
import type { Lesson } from "@curious-minds/shared";

type LessonCardProps = {
  lesson: Lesson;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
};

export function LessonCard({
  lesson,
  liked,
  saved,
  onLike,
  onSave,
}: LessonCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: `${lesson.accent}30` }]}>
      <View style={[styles.visual, { backgroundColor: `${lesson.accent}55` }]}>
        <Text style={styles.visualSymbol}>
          {lesson.illustration === "orbit"
            ? "○"
            : lesson.illustration === "leaf"
              ? "♧"
              : lesson.illustration === "brain"
                ? "◉"
                : lesson.illustration === "network"
                  ? "⌘"
                  : "♥"}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.meta}>{lesson.category} · {lesson.readTime}</Text>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.summary}>{lesson.summary}</Text>

        <View style={styles.takeaway}>
          <Text style={styles.takeawayLabel}>Worth knowing</Text>
          <Text style={styles.takeawayText}>{lesson.takeaway}</Text>
        </View>

        <Pressable onPress={() => void Linking.openURL(lesson.sourceUrl)}>
          <Text style={styles.source}>Source: {lesson.source} ↗</Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={liked ? "Unlike lesson" : "Like lesson"}
            onPress={onLike}
            style={[styles.action, liked && styles.actionActive]}
          >
            <Text style={[styles.actionText, liked && styles.actionTextActive]}>
              {liked ? "♥" : "♡"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? "Remove saved lesson" : "Save lesson"}
            onPress={onSave}
            style={[styles.action, saved && styles.actionActive]}
          >
            <Text style={[styles.actionText, saved && styles.actionTextActive]}>▣</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share lesson"
            onPress={() => void Share.share({
              title: lesson.title,
              message: `${lesson.title}\n\n${lesson.summary}\n\n${lesson.sourceUrl}`,
              url: lesson.sourceUrl,
            })}
            style={styles.action}
          >
            <Text style={styles.actionText}>↗</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 620,
    marginHorizontal: 16,
    marginVertical: 12,
    overflow: "hidden",
    borderColor: "#dfe5da",
    borderRadius: 28,
    borderWidth: 1,
    backgroundColor: "#f8faef",
  },
  visual: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  visualSymbol: {
    color: "#315b43",
    fontSize: 94,
    lineHeight: 110,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  meta: {
    marginBottom: 12,
    color: "#496052",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  title: {
    color: "#152019",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.4,
    lineHeight: 37,
  },
  summary: {
    marginTop: 18,
    color: "#516057",
    fontSize: 16,
    lineHeight: 25,
  },
  takeaway: {
    marginTop: 20,
    padding: 16,
    borderColor: "#dbe4d8",
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: "#ffffffa8",
  },
  takeawayLabel: {
    marginBottom: 5,
    color: "#55785e",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  takeawayText: {
    color: "#3f4d43",
    fontSize: 14,
    lineHeight: 21,
  },
  source: {
    marginTop: 18,
    color: "#657168",
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 22,
  },
  action: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "#d7dfd4",
    borderRadius: 24,
    borderWidth: 1,
    backgroundColor: "#f8faefdd",
  },
  actionActive: {
    borderColor: "#173d2e",
    backgroundColor: "#173d2e",
  },
  actionText: {
    color: "#294335",
    fontSize: 20,
    fontWeight: "700",
  },
  actionTextActive: {
    color: "#fff",
  },
});
