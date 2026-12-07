import {
  AccessibilityInfo,
  Animated,
  Easing,
  Linking,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
  ScrollView,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@curious-minds/shared";

type LessonCardProps = {
  lesson: Lesson;
  height: number;
  liked: boolean;
  saved: boolean;
  active: boolean;
  showSwipeCue: boolean;
  onLike: () => void;
  onSave: () => void;
};

export function LessonCard({
  lesson,
  height,
  liked,
  saved,
  active,
  showSwipeCue,
  onLike,
  onSave,
}: LessonCardProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const reveal = useRef(new Animated.Value(1)).current;
  const motion = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;
  const readSeconds = Math.max(8, Number.parseInt(lesson.readTime, 10) || 18);
  const symbol = lesson.illustration === "orbit"
    ? "○"
    : lesson.illustration === "leaf"
      ? "♧"
      : lesson.illustration === "brain"
        ? "◉"
        : lesson.illustration === "network"
          ? "⌘"
          : "♥";

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReducedMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReducedMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!active || reducedMotion) {
      reveal.setValue(1);
      return;
    }

    reveal.setValue(0.94);
    Animated.timing(reveal, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [active, reducedMotion, reveal]);

  useEffect(() => {
    if (!active || reducedMotion) {
      motion.stopAnimation();
      motion.setValue(0);
      progress.stopAnimation();
      progress.setValue(reducedMotion ? 1 : 0);
      return;
    }

    const ambient = Animated.loop(
      Animated.sequence([
        Animated.timing(motion, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(motion, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    progress.setValue(0);
    const readingTimer = Animated.timing(progress, {
      toValue: 1,
      duration: readSeconds * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    ambient.start();
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 3200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ).start();
    readingTimer.start();

    return () => {
      ambient.stop();
      readingTimer.stop();
      shimmer.stopAnimation();
      shimmer.setValue(0);
    };
  }, [active, motion, progress, readSeconds, reducedMotion]);

  return (
    <Animated.View
      style={[
        styles.card,
        { height, backgroundColor: `${lesson.accent}30` },
        {
          transform: [
            {
              scale: reveal.interpolate({ inputRange: [0.94, 1], outputRange: [0.988, 1] }),
            },
            {
              translateY: reveal.interpolate({ inputRange: [0.94, 1], outputRange: [5, 0] }),
            },
          ],
        },
      ]}
    >
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progress,
            {
              backgroundColor: lesson.accent,
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>
      <View style={[styles.visual, { backgroundColor: `${lesson.accent}55` }]}>
        <Animated.View
          style={[
            styles.motionRing,
            {
              borderColor: lesson.accent,
              opacity: motion.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.48] }),
              transform: [{ scale: motion.interpolate({ inputRange: [0, 1], outputRange: [0.84, 1.16] }) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.motionDot,
            {
              transform: [{
                translateX: motion.interpolate({ inputRange: [0, 1], outputRange: [-34, 34] }),
              }],
              opacity: motion.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 1, 0.2] }),
            },
          ]}
        />
        <Animated.Text
          style={[
            styles.visualSymbol,
            {
              opacity: reveal.interpolate({ inputRange: [0.94, 1], outputRange: [0.75, 1] }),
              transform: [
                {
                  scale: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, lesson.illustration === "pulse" ? 1.08 : 1.03],
                  }),
                },
                {
                  rotate: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: lesson.illustration === "orbit"
                      ? ["-3deg", "5deg"]
                      : ["0deg", "0deg"],
                  }),
                },
              ],
            },
          ]}
        >
          {symbol}
        </Animated.Text>
        <Text style={styles.visualLabel}>{lesson.category}</Text>
        <Animated.View
          style={[
            styles.visualShimmer,
            {
              transform: [{
                translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-90, 390] }),
              }],
            },
          ]}
        />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        bounces={false}
      >
        <View style={styles.lessonBody}>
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
        </View>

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
        {showSwipeCue && (
          <Text style={styles.swipeCue}>Swipe up for the next idea ↓</Text>
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 10,
    marginVertical: 0,
    overflow: "hidden",
    borderColor: "#dfe5da",
    borderRadius: 22,
    borderWidth: 1,
    backgroundColor: "#f8faef",
  },
  visual: {
    height: 92,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  visualSymbol: {
    color: "#315b43",
    fontSize: 42,
    lineHeight: 50,
  },
  motionRing: {
    position: "absolute",
    width: 70,
    height: 70,
    borderWidth: 2,
    borderRadius: 35,
  },
  motionDot: {
    position: "absolute",
    top: 66,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#315b43",
  },
  visualShimmer: {
    position: "absolute",
    top: -20,
    bottom: -20,
    width: 45,
    backgroundColor: "#ffffff26",
    transform: [{ rotate: "18deg" }],
  },
  visualLabel: {
    position: "absolute",
    top: 12,
    left: 14,
    color: "#45604d",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  progressTrack: {
    position: "absolute",
    zIndex: 3,
    top: 0,
    right: 0,
    left: 0,
    height: 3,
    overflow: "hidden",
    backgroundColor: "#dfe5da",
  },
  progress: {
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
  },
  contentInner: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  lessonBody: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 8,
  },
  meta: {
    marginBottom: 8,
    color: "#496052",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  title: {
    color: "#152019",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
    lineHeight: 34,
  },
  summary: {
    marginTop: 12,
    color: "#516057",
    fontSize: 14,
    lineHeight: 21,
  },
  takeaway: {
    marginTop: 13,
    padding: 13,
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
    fontSize: 13,
    lineHeight: 19,
  },
  source: {
    marginTop: 12,
    color: "#657168",
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 18,
    paddingTop: 12,
    borderTopColor: "#dfe5da",
    borderTopWidth: 1,
  },
  action: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "#d7dfd4",
    borderRadius: 21,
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
  swipeCue: {
    marginTop: 10,
    color: "#7a857d",
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
});
