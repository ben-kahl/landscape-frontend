import type {
  AuthorizationServer,
  Client,
  TokenEndpointResponse,
} from "oauth4webapi";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  LandscapeOAuthClient,
  readStoredOAuthSession,
  type OAuthProtocol,
} from "./oauth-client";

function createProtocol(overrides: Partial<OAuthProtocol> = {}): OAuthProtocol {
  const server: AuthorizationServer = {
    issuer: "http://localhost:8000",
    authorization_endpoint: "http://localhost:8000/oauth/authorize",
    token_endpoint: "http://localhost:8000/oauth/token",
    registration_endpoint: "http://localhost:8000/oauth/register",
  };
  const registeredClient: Client = {
    client_id: "landscape-frontend-client",
  };
  const codeToken: TokenEndpointResponse = {
    access_token: "access-from-code",
    refresh_token: "refresh-from-code",
    expires_in: 3600,
    scope: "frontend",
    token_type: "bearer",
  };
  const refreshedToken: TokenEndpointResponse = {
    access_token: "access-from-refresh",
    refresh_token: "refresh-rotated",
    expires_in: 7200,
    scope: "frontend",
    token_type: "bearer",
  };

  return {
    discover: vi.fn(() => Promise.resolve(server)),
    registerClient: vi.fn(() => Promise.resolve(registeredClient)),
    randomCodeVerifier: vi.fn(() => "test-code-verifier"),
    randomState: vi.fn(() => "test-state"),
    pkceChallenge: vi.fn(() => Promise.resolve("test-code-challenge")),
    exchangeCode: vi.fn(() => Promise.resolve(codeToken)),
    refreshToken: vi.fn(() => Promise.resolve(refreshedToken)),
    ...overrides,
  };
}

describe("LandscapeOAuthClient", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("discovers the API origin, dynamically registers once per origin, and starts a PKCE redirect", async () => {
    const redirectedTo: string[] = [];
    const protocol = createProtocol();
    const client = new LandscapeOAuthClient({
      apiOrigin: "http://localhost:8000",
      protocol,
      redirectUri: "http://localhost/oauth/callback",
      redirectTo: (url) => redirectedTo.push(url),
    });

    const authorizationUrl = await client.connect();
    await client.connect();

    expect(protocol.discover).toHaveBeenCalledWith("http://localhost:8000");
    expect(protocol.registerClient).toHaveBeenCalledTimes(1);
    expect(protocol.registerClient).toHaveBeenCalledWith(
      expect.objectContaining({ issuer: "http://localhost:8000" }),
      expect.objectContaining({
        client_name: "Landscape Frontend",
        redirect_uris: ["http://localhost/oauth/callback"],
        scope: "frontend",
        token_endpoint_auth_method: "none",
      }),
    );
    expect(redirectedTo).toHaveLength(2);
    expect(authorizationUrl.searchParams.get("response_type")).toBe("code");
    expect(authorizationUrl.searchParams.get("client_id")).toBe(
      "landscape-frontend-client",
    );
    expect(authorizationUrl.searchParams.get("scope")).toBe("frontend");
    expect(authorizationUrl.searchParams.get("state")).toBe("test-state");
    expect(authorizationUrl.searchParams.get("code_challenge")).toBe(
      "test-code-challenge",
    );
  });

  it("rejects callback state that does not match the pending authorization request", async () => {
    const protocol = createProtocol();
    const client = new LandscapeOAuthClient({
      apiOrigin: "http://localhost:8000",
      protocol,
      redirectTo: () => undefined,
      redirectUri: "http://localhost/oauth/callback",
    });

    await client.connect();

    await expect(
      client.handleCallback(
        "http://localhost/oauth/callback?code=abc&state=wrong-state",
      ),
    ).rejects.toThrow(/state/i);
    expect(protocol.exchangeCode).not.toHaveBeenCalled();
    expect(readStoredOAuthSession()).toBeNull();
  });

  it("exchanges a matching authorization code callback and persists the token session", async () => {
    const protocol = createProtocol();
    const client = new LandscapeOAuthClient({
      apiOrigin: "http://localhost:8000",
      protocol,
      redirectTo: () => undefined,
      redirectUri: "http://localhost/oauth/callback",
      now: () => 1_000,
    });

    await client.connect();
    const session = await client.handleCallback(
      "http://localhost/oauth/callback?code=abc&state=test-state",
    );

    expect(protocol.exchangeCode).toHaveBeenCalledWith(
      expect.objectContaining({
        token_endpoint: "http://localhost:8000/oauth/token",
      }),
      expect.objectContaining({ client_id: "landscape-frontend-client" }),
      expect.any(URLSearchParams),
      "http://localhost/oauth/callback",
      "test-code-verifier",
    );
    expect(session.accessToken).toBe("access-from-code");
    expect(readStoredOAuthSession()).toMatchObject({
      accessToken: "access-from-code",
      refreshToken: "refresh-from-code",
      scope: "frontend",
      expiresAt: 3_601_000,
    });
  });

  it("refreshes an expired stored token session", async () => {
    const protocol = createProtocol();
    const client = new LandscapeOAuthClient({
      apiOrigin: "http://localhost:8000",
      protocol,
      now: () => 10_000,
    });
    const expiredSession = {
      accessToken: "expired-access",
      refreshToken: "refresh-from-code",
      expiresAt: 5_000,
      scope: "frontend",
      apiOrigin: "http://localhost:8000",
    };
    window.localStorage.setItem(
      "landscape.auth",
      JSON.stringify(expiredSession),
    );
    window.localStorage.setItem(
      "landscape.oauth.client.http://localhost:8000",
      JSON.stringify({ client_id: "landscape-frontend-client" }),
    );

    await expect(client.getAccessToken()).resolves.toBe("access-from-refresh");

    expect(protocol.refreshToken).toHaveBeenCalledWith(
      expect.objectContaining({
        token_endpoint: "http://localhost:8000/oauth/token",
      }),
      expect.objectContaining({ client_id: "landscape-frontend-client" }),
      "refresh-from-code",
    );
    expect(readStoredOAuthSession()).toMatchObject({
      accessToken: "access-from-refresh",
      refreshToken: "refresh-rotated",
      expiresAt: 7_210_000,
    });
  });

  it("clears local OAuth state on logout", async () => {
    const revoked: TokenEndpointResponse = {
      access_token: "unused",
      token_type: "bearer",
    };
    const protocol = createProtocol({
      refreshToken: vi.fn(() => Promise.resolve(revoked)),
    });
    const client = new LandscapeOAuthClient({
      apiOrigin: "http://localhost:8000",
      protocol,
      redirectTo: () => undefined,
    });

    await client.connect();
    window.localStorage.setItem(
      "landscape.auth",
      JSON.stringify({ accessToken: "access-from-code" }),
    );

    client.logout();

    expect(window.localStorage.getItem("landscape.auth")).toBeNull();
    expect(readStoredOAuthSession()).toBeNull();
    expect(
      window.localStorage.getItem(
        "landscape.oauth.client.http://localhost:8000",
      ),
    ).toBeNull();
  });
});
