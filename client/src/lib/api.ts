import { APP_CONFIG } from "./config";

type ApiErrorBody = {
  error?: string;
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${APP_CONFIG.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const data = (await response.json().catch(() => null)) as
    | T
    | ApiErrorBody
    | null;

  if (!response.ok) {
    const errorMessage =
      data && typeof data === "object" && "error" in data
        ? (data as ApiErrorBody).error
        : `Request failed with status ${response.status}`;

    throw new Error(errorMessage ?? "Request failed");
  }

  return data as T;
}
