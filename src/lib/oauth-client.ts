import * as oauth from "oauth4webapi";
import type {
  AuthorizationServer,
  Client,
  TokenEndpointResponse,
} from "oauth4webapi";

import {
  AUTH_KEY,
  clearAuthState,
  readApiOrigin,
  writeAuthState,
} from "@/lib/preferences";

type ClientMetadata = Partial<Client> & {
  client_name: string;
  redirect_uris: string[];
  scope: string;
  token_endpoint_auth_method: "none";
  grant_types: string[];
  response_types: string[];
};

export type StoredOAuthSession = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  scope: string | null;
  apiOrigin: string;
};

type PendingAuthorization = {
  apiOrigin: string;
  codeVerifier: string;
  redirectUri: string;
  scope: string;
  state: string;
};

export type OAuthProtocol = {
  discover(this: void, apiOrigin: string): Promise<AuthorizationServer>;
  registerClient(
    this: void,
    server: AuthorizationServer,
    metadata: ClientMetadata,
  ): Promise<Client>;
  randomCodeVerifier(this: void): string;
  randomState(this: void): string;
  pkceChallenge(this: void, codeVerifier: string): Promise<string>;
  exchangeCode(
    this: void,
    server: AuthorizationServer,
    client: Client,
    callbackParameters: URLSearchParams,
    redirectUri: string,
    codeVerifier: string,
  ): Promise<TokenEndpointResponse>;
  refreshToken(
    this: void,
    server: AuthorizationServer,
    client: Client,
    refreshToken: string,
  ): Promise<TokenEndpointResponse>;
};

type LandscapeOAuthClientOptions = {
  apiOrigin?: string;
  protocol?: OAuthProtocol;
  redirectTo?: (url: string) => void;
  redirectUri?: string;
  scope?: string;
  now?: () => number;
};

const DEFAULT_SCOPE = "frontend";
const OAUTH_CLIENT_KEY_PREFIX = "landscape.oauth.client.";
const OAUTH_PENDING_KEY = "landscape.oauth.pending";

export class LandscapeOAuthClient {
  private readonly apiOrigin: string;
  private readonly now: () => number;
  private readonly protocol: OAuthProtocol;
  private readonly redirectTo: (url: string) => void;
  private readonly redirectUri: string;
  private readonly scope: string;

  constructor(options: LandscapeOAuthClientOptions = {}) {
    this.apiOrigin = normalizeOrigin(options.apiOrigin ?? readApiOrigin());
    this.now = options.now ?? (() => Date.now());
    this.protocol = options.protocol ?? createOAuth4WebApiProtocol();
    this.redirectTo =
      options.redirectTo ?? ((url) => window.location.assign(url));
    this.redirectUri =
      options.redirectUri ?? `${window.location.origin}/oauth/callback`;
    this.scope = options.scope ?? DEFAULT_SCOPE;
  }

  async connect(): Promise<URL> {
    const server = await this.protocol.discover(this.apiOrigin);
    const client = await this.getOrRegisterClient(server);
    const codeVerifier = this.protocol.randomCodeVerifier();
    const state = this.protocol.randomState();
    const codeChallenge = await this.protocol.pkceChallenge(codeVerifier);

    writeJson(OAUTH_PENDING_KEY, {
      apiOrigin: this.apiOrigin,
      codeVerifier,
      redirectUri: this.redirectUri,
      scope: this.scope,
      state,
    } satisfies PendingAuthorization);

    const authorizationUrl = new URL(required(server.authorization_endpoint));
    authorizationUrl.searchParams.set("response_type", "code");
    authorizationUrl.searchParams.set("client_id", client.client_id);
    authorizationUrl.searchParams.set("redirect_uri", this.redirectUri);
    authorizationUrl.searchParams.set("scope", this.scope);
    authorizationUrl.searchParams.set("state", state);
    authorizationUrl.searchParams.set("code_challenge", codeChallenge);
    authorizationUrl.searchParams.set("code_challenge_method", "S256");

    this.redirectTo(authorizationUrl.toString());
    return authorizationUrl;
  }

  async handleCallback(callbackUrl: string): Promise<StoredOAuthSession> {
    const pending = readJson<PendingAuthorization>(OAUTH_PENDING_KEY);
    if (!pending) {
      throw new Error("OAuth callback has no pending authorization request.");
    }

    const callback = new URL(callbackUrl);
    if (callback.searchParams.get("state") !== pending.state) {
      throw new Error("OAuth callback state does not match pending request.");
    }

    const server = await this.protocol.discover(pending.apiOrigin);
    const client = await this.getOrRegisterClient(server, pending.apiOrigin);
    const token = await this.protocol.exchangeCode(
      server,
      client,
      callback.searchParams,
      pending.redirectUri,
      pending.codeVerifier,
    );
    const session = persistToken(token, pending.apiOrigin, this.now());

    window.localStorage.removeItem(OAUTH_PENDING_KEY);
    return session;
  }

  async getAccessToken(): Promise<string | null> {
    const session = readStoredOAuthSession();
    if (!session) {
      return null;
    }

    if (!isExpired(session, this.now())) {
      return session.accessToken;
    }

    if (!session.refreshToken) {
      clearAuthState();
      return null;
    }

    const refreshed = await this.refresh(session);
    return refreshed.accessToken;
  }

  async refresh(
    session = readStoredOAuthSession(),
  ): Promise<StoredOAuthSession> {
    if (!session?.refreshToken) {
      throw new Error("OAuth session has no refresh token.");
    }

    const server = await this.protocol.discover(session.apiOrigin);
    const client = await this.getOrRegisterClient(server, session.apiOrigin);
    const token = await this.protocol.refreshToken(
      server,
      client,
      session.refreshToken,
    );

    return persistToken(token, session.apiOrigin, this.now(), session);
  }

  logout(): void {
    clearAuthState();
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("landscape.oauth.")) {
        window.localStorage.removeItem(key);
      }
    }
  }

  private async getOrRegisterClient(
    server: AuthorizationServer,
    origin = this.apiOrigin,
  ): Promise<Client> {
    const storageKey = clientStorageKey(origin);
    const stored = readJson<Client>(storageKey);
    if (stored?.client_id) {
      return stored;
    }

    const registered = await this.protocol.registerClient(server, {
      client_name: "Landscape Frontend",
      redirect_uris: [this.redirectUri],
      scope: this.scope,
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
    });
    writeJson(storageKey, registered);

    return registered;
  }
}

export function readStoredOAuthSession(): StoredOAuthSession | null {
  const raw = readJson<Partial<StoredOAuthSession>>(AUTH_KEY);
  if (!raw?.accessToken) {
    return null;
  }

  return {
    accessToken: raw.accessToken,
    refreshToken: raw.refreshToken ?? null,
    expiresAt: raw.expiresAt ?? null,
    scope: raw.scope ?? null,
    apiOrigin: raw.apiOrigin ?? readApiOrigin(),
  };
}

function createOAuth4WebApiProtocol(): OAuthProtocol {
  return {
    async discover(apiOrigin) {
      const issuer = new URL(apiOrigin);
      const response = await oauth.discoveryRequest(issuer, {
        algorithm: "oauth2",
        ...localDevelopmentOptions(issuer),
      });

      return oauth.processDiscoveryResponse(issuer, response);
    },
    async registerClient(server, metadata) {
      const response = await oauth.dynamicClientRegistrationRequest(
        server,
        metadata,
        localDevelopmentOptions(new URL(server.issuer)),
      );

      return oauth.processDynamicClientRegistrationResponse(response);
    },
    randomCodeVerifier: oauth.generateRandomCodeVerifier,
    randomState: oauth.generateRandomState,
    pkceChallenge: oauth.calculatePKCECodeChallenge,
    async exchangeCode(
      server,
      client,
      callbackParameters,
      redirectUri,
      codeVerifier,
    ) {
      const response = await oauth.authorizationCodeGrantRequest(
        server,
        client,
        oauth.None(),
        callbackParameters,
        redirectUri,
        codeVerifier,
        localDevelopmentOptions(new URL(server.issuer)),
      );

      return oauth.processAuthorizationCodeResponse(server, client, response);
    },
    async refreshToken(server, client, refreshToken) {
      const response = await oauth.refreshTokenGrantRequest(
        server,
        client,
        oauth.None(),
        refreshToken,
        localDevelopmentOptions(new URL(server.issuer)),
      );

      return oauth.processRefreshTokenResponse(server, client, response);
    },
  };
}

function persistToken(
  token: TokenEndpointResponse,
  apiOrigin: string,
  now: number,
  previous?: StoredOAuthSession,
): StoredOAuthSession {
  const session: StoredOAuthSession = {
    accessToken: token.access_token,
    refreshToken: token.refresh_token ?? previous?.refreshToken ?? null,
    expiresAt:
      typeof token.expires_in === "number"
        ? now + token.expires_in * 1000
        : null,
    scope: token.scope ?? previous?.scope ?? null,
    apiOrigin,
  };

  writeAuthState(session);
  return session;
}

function isExpired(session: StoredOAuthSession, now: number): boolean {
  return typeof session.expiresAt === "number" && session.expiresAt <= now;
}

function clientStorageKey(apiOrigin: string): string {
  return `${OAUTH_CLIENT_KEY_PREFIX}${normalizeOrigin(apiOrigin)}`;
}

function normalizeOrigin(origin: string): string {
  return new URL(origin).origin;
}

function required(value: string | undefined): string {
  if (!value) {
    throw new Error("OAuth authorization endpoint was not discovered.");
  }

  return value;
}

function localDevelopmentOptions(issuer: URL) {
  return issuer.protocol === "http:"
    ? { [oauth.allowInsecureRequests]: true }
    : {};
}

function readJson<T>(key: string): T | null {
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}
