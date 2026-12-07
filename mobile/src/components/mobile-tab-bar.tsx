import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabIcon } from "@/components/tab-icon";

const tabMeta = {
  index: { label: "For you" },
  discover: { label: "Discover" },
  saved: { label: "Saved" },
  liked: { label: "Liked" },
  profile: { label: "Profile" },
} as const;

type MobileTabBarProps = {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  emitter: {
    emit: (event: {
      type: "tabPress";
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
};

export function MobileTabBar({ state, emitter, navigateToTab }: MobileTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 7) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const active = state.index === index;
          const meta = tabMeta[route.name as keyof typeof tabMeta];

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!active && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.item, active && styles.itemActive]}
            >
              <TabIcon
                name={route.name as keyof typeof tabMeta}
                active={active}
              />
              <Text style={[styles.label, active && styles.labelActive]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 6,
    backgroundColor: "#f8faefee",
  },
  bar: {
    width: "100%",
    maxWidth: 430,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    borderColor: "#ffffff55",
    borderRadius: 24,
    borderWidth: 1,
    backgroundColor: "#163d2eea",
    shadowColor: "#10251c",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
    elevation: 16,
  },
  item: {
    minWidth: 54,
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 7,
    paddingVertical: 8,
    borderRadius: 15,
  },
  itemActive: {
    backgroundColor: "#ffffff18",
  },
  label: {
    color: "#b8c8bf",
    fontSize: 9,
    fontWeight: "600",
  },
  labelActive: {
    color: "#fff",
    fontWeight: "800",
  },
});
