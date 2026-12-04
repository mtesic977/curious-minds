import type {
  InteractionKind,
  InteractionState,
  Lesson,
} from "@curious-minds/shared";
import { isInteractionState, isLessonResponse } from "@curious-minds/shared";
import { environment } from "@/config/environment";
import { sessionStorage } from "@/lib/storage";

const API_URL = environment.apiUrl;
const anonymousTokenKey = "curious-anonymous-token";
const authenticatedTokenKey = "curious-authenticated-token";

async function request(path: string, init: RequestInit = {}, token?: string) {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response;
}

async function requireToken() {
  const authenticated = await sessionStorage.getItem(authenticatedTokenKey);
  if (authenticated) return authenticated;

  const anonymous = await sessionStorage.getItem(anonymousTokenKey);
  if (anonymous) return anonymous;

  const response = await fetch(`${API_URL}/api/mobile/session`, { method: "POST" });
  if (!response.ok) throw new Error("Unable to start a mobile session.");
  const payload = await response.json() as { token?: string };
  if (!payload.token) throw new Error("The mobile session response was invalid.");

  await sessionStorage.setItem(anonymousTokenKey, payload.token);
  return payload.token;
}

export async function getLessons(): Promise<Lesson[]> {
  const response = await request("/api/lessons");
  if (!response.ok) throw new Error(`Unable to load lessons (${response.status}).`);
  const payload: unknown = await response.json();
  if (!isLessonResponse(payload)) throw new Error("Invalid lessons response.");
  return payload.lessons;
}

export async function getInteractions(): Promise<InteractionState> {
  const token = await requireToken();
  const response = await request("/api/interactions", {}, token);
  if (!response.ok) throw new Error("Unable to load interactions.");
  const payload: unknown = await response.json();
  if (!isInteractionState(payload)) throw new Error("Invalid interactions response.");
  return payload;
}

export async function setInteraction(
  lessonId: number,
  kind: InteractionKind,
  active: boolean,
): Promise<InteractionState> {
  const token = await requireToken();
  const response = await request(
    "/api/interactions",
    {
      method: "PUT",
      body: JSON.stringify({ lessonId, kind, active }),
    },
    token,
  );
  if (!response.ok) throw new Error("Unable to update this lesson.");
  const payload: unknown = await response.json();
  if (!isInteractionState(payload)) throw new Error("Invalid interactions response.");
  return payload;
}

export type MobileUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

export async function getMobileUser(): Promise<MobileUser | null> {
  const token = await sessionStorage.getItem(authenticatedTokenKey);
  if (!token) return null;
  const response = await request("/api/mobile/session", {}, token);
  if (response.status === 401) {
    await sessionStorage.deleteItem(authenticatedTokenKey);
    return null;
  }
  if (!response.ok) throw new Error("Unable to load the account.");
  const payload = await response.json() as { user?: MobileUser | null };
  if (!payload.user) await sessionStorage.deleteItem(authenticatedTokenKey);
  return payload.user ?? null;
}

export async function completeSignIn(token: string) {
  const anonymousToken = await sessionStorage.getItem(anonymousTokenKey);
  await sessionStorage.setItem(authenticatedTokenKey, token);

  if (anonymousToken) {
    const response = await request(
      "/api/mobile/session/merge",
      {
        method: "POST",
        headers: { "X-Anonymous-Token": anonymousToken },
      },
      token,
    );
    if (!response.ok) throw new Error("Unable to migrate anonymous lessons.");
    await sessionStorage.deleteItem(anonymousTokenKey);
  }

  return getMobileUser();
}

export async function signOut() {
  const token = await sessionStorage.getItem(authenticatedTokenKey);
  if (token) await request("/api/mobile/session", { method: "DELETE" }, token);
  await sessionStorage.deleteItem(authenticatedTokenKey);
}

export const mobileConfig = {
  apiUrl: API_URL,
};
