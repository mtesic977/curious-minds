import { FlatList, RefreshControl, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useRef, useState } from "react";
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
  const { height: windowHeight } = useWindowDimensions();
  const [availableHeight, setAvailableHeight] = useState(windowHeight);
  const [activeIndex, setActiveIndex] = useState(0);
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 65 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: {
    viewableItems: Array<{ index: number | undefined }>;
  }) => {
    const next = viewableItems.find((item) => item.index !== null)?.index;
    if (next !== null && next !== undefined) setActiveIndex(next);
  }).current;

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
    <View
      style={styles.pager}
      onLayout={(event) => setAvailableHeight(event.nativeEvent.layout.height)}
    >
      <FlatList
        data={lessons}
        keyExtractor={(lesson) => String(lesson.id)}
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        disableIntervalMomentum
        pagingEnabled
        nestedScrollEnabled
        snapToAlignment="start"
        snapToInterval={availableHeight}
        bounces={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />
        }
        getItemLayout={(_, index) => ({
          length: availableHeight,
          offset: availableHeight * index,
          index,
        })}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.page,
              { height: availableHeight },
            ]}
          >
            <LessonCard
              lesson={item}
              height={availableHeight - 8}
              active={index === activeIndex}
              showSwipeCue={index === 0 && activeIndex === 0}
              liked={liked.has(item.id)}
              saved={saved.has(item.id)}
              onLike={() => void toggleInteraction(item.id, "liked")}
              onSave={() => void toggleInteraction(item.id, "saved")}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pager: {
    flex: 1,
    overflow: "hidden",
  },
  page: {
    justifyContent: "center",
    backgroundColor: "#f8faef",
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
