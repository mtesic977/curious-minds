import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";
import { useApp } from "@/providers/app-provider";
import { environment } from "@/config/environment";

export function ScreenState({ children }: { children: ReactNode }) {
  const { loading, error, refresh } = useApp();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#173d2e" />
        <Text style={styles.loading}>Loading curious ideas…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Could not load lessons</Text>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.retry} onPress={() => void refresh()}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (__DEV__ && environment.apiUrl.includes("localhost")) {
    return (
      <View style={styles.developmentBanner}>
        <Text style={styles.developmentText}>API: {environment.apiUrl}</Text>
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: "#f8faef",
  },
  developmentBanner: {
    flex: 1,
    backgroundColor: "#f8faef",
  },
  developmentText: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    color: "#6a755f",
    backgroundColor: "#edf2e6",
    fontSize: 10,
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  loading: {
    marginTop: 12,
    color: "#5c665e",
  },
  errorTitle: {
    color: "#152019",
    fontSize: 24,
    fontWeight: "800",
  },
  error: {
    marginTop: 8,
    color: "#5c665e",
    textAlign: "center",
  },
  retry: {
    marginTop: 20,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: "#173d2e",
  },
  retryText: {
    color: "#fff",
    fontWeight: "700",
  },
});
