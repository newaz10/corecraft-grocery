import type { LoginResult } from "../types/auth";

const DUMMYJSON_LOGIN_URL = "https://dummyjson.com/auth/login";

interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  accessToken?: string;
  token?: string;
  message?: string;
}

/**
 * DummyJSON only authenticates its own seeded users.
 * This alias lets a reviewer sign in with memorable credentials while the
 * network call still goes through the real DummyJSON auth endpoint.
 */
const DEMO_ALIAS = {
  username: "newaz",
  password: "123456",
  upstream: {
    username: "emilys",
    password: "emilyspass",
  },
  identity: {
    username: "newaz",
    email: "newaz@corecraft.dev",
    firstName: "Newaz",
    lastName: "MH",
    displayName: "MH Newaz",
  },
};

export const DEMO_CREDENTIALS = {
  username: DEMO_ALIAS.username,
  password: DEMO_ALIAS.password,
};

function resolveCredentials(username: string, password: string) {
  const isDemoAlias =
    username.trim().toLowerCase() === DEMO_ALIAS.username &&
    password === DEMO_ALIAS.password;

  return {
    isDemoAlias,
    payload: isDemoAlias
      ? DEMO_ALIAS.upstream
      : { username: username.trim(), password },
  };
}

export async function loginWithDummyJson(
  username: string,
  password: string,
): Promise<LoginResult> {
  const { isDemoAlias, payload } = resolveCredentials(username, password);

  const response = await fetch(DUMMYJSON_LOGIN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: payload.username,
      password: payload.password,
      expiresInMins: 60,
    }),
  });

  const data = (await response
    .json()
    .catch(() => null)) as DummyJsonLoginResponse | null;

  if (!response.ok || !data) {
    throw new Error(
      data?.message ?? "Login failed. Check your connection and try again.",
    );
  }

  const accessToken = data.accessToken ?? data.token;

  if (!accessToken) {
    throw new Error("Login response did not include an access token.");
  }

  const firstName = isDemoAlias
    ? DEMO_ALIAS.identity.firstName
    : data.firstName;
  const lastName = isDemoAlias ? DEMO_ALIAS.identity.lastName : data.lastName;

  return {
    // Keep the real DummyJSON id so order history always matches the account.
    user: {
      id: data.id,
      username: isDemoAlias ? DEMO_ALIAS.identity.username : data.username,
      email: isDemoAlias ? DEMO_ALIAS.identity.email : data.email,
      firstName,
      lastName,
      displayName: isDemoAlias
        ? DEMO_ALIAS.identity.displayName
        : `${data.firstName} ${data.lastName}`.trim(),
    },
    accessToken,
    usedDemoAlias: isDemoAlias,
  };
}
