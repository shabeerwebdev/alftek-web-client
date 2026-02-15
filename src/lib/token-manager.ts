/**
 * Token Manager
 * 
 * Handles secure storage and retrieval of JWT tokens
 * Uses localStorage for persistence
 */

const TOKEN_KEY = 'alftek_access_token';
const REFRESH_TOKEN_KEY = 'alftek_refresh_token';
const TOKEN_EXPIRY_KEY = 'alftek_token_expiry';

export const tokenManager = {
  /**
   * Get the access token from storage
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Get the refresh token from storage
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Store tokens in localStorage and cookies
   */
  setTokens(accessToken: string, refreshToken: string, expiresAt: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiresAt);

    // Also set a cookie for the middleware to read
    // Path=/ ensures it's available on all routes
    // SameSite=Lax is a good default for auth cookies
    const expiryDate = new Date(expiresAt).toUTCString();
    document.cookie = `${TOKEN_KEY}=${accessToken}; Path=/; Expires=${expiryDate}; SameSite=Lax`;
  },

  /**
   * Remove all tokens from storage and cookies
   */
  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);

    // Clear the cookie
    document.cookie = `${TOKEN_KEY}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  },

  /**
   * Check if the access token is expired
   */
  isTokenExpired(): boolean {
    if (typeof window === 'undefined') return true;
    
    const expiryStr = localStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiryStr) return true;

    const expiry = new Date(expiryStr);
    const now = new Date();
    
    // Consider token expired 30 seconds before actual expiry to account for clock skew
    return expiry.getTime() - now.getTime() < 30000;
  },

  /**
   * Check if we have a valid token
   */
  hasValidToken(): boolean {
    return !!this.getAccessToken() && !this.isTokenExpired();
  },
};
