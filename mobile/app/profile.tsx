import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Alert, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { mobileConfig } from "@/lib/api";
import { useApp } from "@/providers/app-provider";

WebBrowser.maybeCompleteAuthSession();

export default function ProfileScreen() {
  const { user, finishSignIn, logOut, liked, saved } = useApp();
  const [signingIn, setSigningIn] = useState(false);

  async function signIn() {
    setSigningIn(true);
    try {
      const result = await WebBrowser.openAuthSessionAsync(
        `${mobileConfig.apiUrl}/api/auth/mobile/start?redirect_uri=${
          encodeURIComponent(Linking.createURL("/auth/callback"))
        }`,
        Linking.createURL("/auth/callback"),
      );
      if (result.type !== "success") return;

      const parsed = Linking.parse(result.url);
      const token = parsed.queryParams?.token;
      const error = parsed.queryParams?.error;
      if (typeof error === "string") throw new Error(error);
      if (typeof token !== "string") throw new Error("No mobile session was returned.");
      await finishSignIn(token);
    } catch (error) {
      Alert.alert(
        "Sign-in failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        {user?.image ? (
          <Image source={{ uri: user.image }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.slice(0, 2).toUpperCase() ?? "CM"}</Text>
          </View>
        )}
        <Text style={styles.title}>{user?.name ?? "Keep learning anywhere"}</Text>
        <Text style={styles.description}>
          {user
            ? "Your likes and saved ideas are linked to this account."
            : "Your ideas are stored anonymously on this device. Sign in to sync them across devices."}
        </Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{saved.size}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{liked.size}</Text>
            <Text style={styles.statLabel}>Liked</Text>
          </View>
        </View>

        {user ? (
          <Pressable style={styles.secondaryButton} onPress={() => void logOut()}>
            <Text style={styles.secondaryButtonText}>Sign out</Text>
          </Pressable>
        ) : (
          <Pressable
            disabled={signingIn}
            style={[styles.button, signingIn && styles.buttonDisabled]}
            onPress={() => void signIn()}
          >
            <Text style={styles.buttonText}>{signingIn ? "Opening GitHub…" : "Sign in with GitHub"}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8faef" },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  avatar: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 41,
    backgroundColor: "#d8e9d0",
  },
  avatarImage: { width: 82, height: 82, borderRadius: 41 },
  avatarText: { color: "#173d2e", fontSize: 25, fontWeight: "800" },
  title: { marginTop: 20, color: "#152019", fontSize: 29, fontWeight: "800", textAlign: "center" },
  description: {
    maxWidth: 380,
    marginTop: 10,
    color: "#5c665e",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
  },
  stats: { flexDirection: "row", gap: 18, marginTop: 28 },
  stat: {
    width: 110,
    padding: 18,
    borderColor: "#dfe5da",
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  statNumber: { color: "#173d2e", fontSize: 28, fontWeight: "800" },
  statLabel: { marginTop: 3, color: "#68746b", fontSize: 12 },
  button: {
    minWidth: 220,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    borderRadius: 999,
    backgroundColor: "#173d2e",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  secondaryButton: {
    minWidth: 160,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    borderColor: "#173d2e",
    borderRadius: 999,
    borderWidth: 1,
  },
  secondaryButtonText: { color: "#173d2e", fontWeight: "800" },
});
