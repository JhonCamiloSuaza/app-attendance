import { Preferences } from "@capacitor/preferences";

const BACKEND_URL_KEY = "app-attendance.backend-url";

export async function getSavedBackendUrl(): Promise<string> {
  const { value } = await Preferences.get({ key: BACKEND_URL_KEY });
  return value ?? "";
}

export async function saveBackendUrl(url: string): Promise<void> {
  await Preferences.set({ key: BACKEND_URL_KEY, value: url });
}

