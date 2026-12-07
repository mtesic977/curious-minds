import { StyleSheet, Text, View } from "react-native";

type TabIconProps = {
  name: "index" | "discover" | "saved" | "liked" | "profile";
  active: boolean;
};

export function TabIcon({ name, active }: TabIconProps) {
  const color = active ? "#b7ed64" : "#b8c8bf";

  if (name === "saved") {
    return (
      <View style={[styles.iconBox, { borderColor: color }]}>
        <View style={[styles.bookmarkCutout, { borderBottomColor: color }]} />
      </View>
    );
  }

  if (name === "profile") {
    return (
      <View style={styles.profile}>
        <View style={[styles.profileHead, { backgroundColor: color }]} />
        <View style={[styles.profileBody, { borderColor: color }]} />
      </View>
    );
  }

  if (name === "discover") {
    return (
      <View style={styles.search}>
        <View style={[styles.searchCircle, { borderColor: color }]} />
        <View style={[styles.searchHandle, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <Text style={[styles.symbol, { color }]}>
      {name === "liked" ? "♥" : "✦"}
    </Text>
  );
}

const styles = StyleSheet.create({
  symbol: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 21,
  },
  iconBox: {
    width: 16,
    height: 20,
    marginTop: 1,
    borderWidth: 1.7,
    borderRadius: 3,
  },
  bookmarkCutout: {
    position: "absolute",
    right: 2,
    bottom: -1,
    left: 2,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderRightColor: "transparent",
    borderLeftColor: "transparent",
    backgroundColor: "#163d2e",
  },
  profile: {
    width: 22,
    height: 21,
    alignItems: "center",
  },
  profileHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  profileBody: {
    width: 18,
    height: 10,
    marginTop: 3,
    borderWidth: 1.7,
    borderBottomWidth: 0,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  search: {
    width: 21,
    height: 21,
  },
  searchCircle: {
    width: 14,
    height: 14,
    borderWidth: 1.7,
    borderRadius: 7,
  },
  searchHandle: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 8,
    height: 1.8,
    borderRadius: 1,
    transform: [{ rotate: "45deg" }],
  },
});
