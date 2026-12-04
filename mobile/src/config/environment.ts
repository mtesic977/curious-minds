import { Platform } from "react-native";

const developmentDefaults = {
  android: "http://10.0.2.2:3000",
  ios: "http://localhost:3000",
  web: "http://localhost:3000",
} as const;

function normalizeApiUrl(value: string): string {
  const url = new URL(value.trim());
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("EXPO_PUBLIC_API_URL must use http:// or https://.");
  }
  return url.toString().replace(/\/$/, "");
}

function getApiUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return normalizeApiUrl(configured);

  if (__DEV__) {
    if (Platform.OS === "android") return developmentDefaults.android;
    if (Platform.OS === "ios") return developmentDefaults.ios;
    return developmentDefaults.web;
  }

  throw new Error(
    "EXPO_PUBLIC_API_URL is required for production mobile builds.",
  );
}

export const environment = {
  apiUrl: getApiUrl(),
  isDevelopment: Boolean(__DEV__),
};
