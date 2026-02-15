import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { tokenManager } from '@/lib/token-manager';
import { ROUTES } from '@/lib/constants';

// Create the base instance
export const AXIOS_INSTANCE = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api', // Default to dev
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. Request Interceptor: Inject Token
AXIOS_INSTANCE.interceptors.request.use((config) => {
  const token = tokenManager.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. Response Interceptor: Handle 401 Refresh & Unwrapping
AXIOS_INSTANCE.interceptors.response.use(
  (response) => {
    // Optional: Unwrap the response here if you want your hooks to return data directly
    // But Orval often expects the full AxiosResponse object to type matches.
    // We will return the response as-is, but the customInstance wrapper below handles the promise.
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - Attempt Refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = tokenManager.getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');

        // Call refresh endpoint directly using a clean axios instance to avoid loops
        const refreshResponse = await axios.post(
          `${AXIOS_INSTANCE.defaults.baseURL}/auth/refresh`,
          { refreshToken }
        );

        const { token, refreshToken: newRefreshToken, expiresAt } = refreshResponse.data.data;

        // Store new tokens
        tokenManager.setTokens(token, newRefreshToken, expiresAt);

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
        }
        
        return AXIOS_INSTANCE(originalRequest);
      } catch (refreshError) {
        // Refresh failed - Logout user
        tokenManager.clearTokens();
        // We can't use Next.js router here (not a component), so we use window
        if (typeof window !== 'undefined') {
          window.location.href = ROUTES.LOGIN;
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// The custom instance signature expected by Orval
export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const source = axios.CancelToken.source();
  const promise = AXIOS_INSTANCE({
    ...config,
    ...options,
    cancelToken: source.token,
  }).then(({ data }) => data);

  // @ts-ignore
  promise.cancel = () => {
    source.cancel('Query was cancelled');
  };

  return promise;
};

export type ErrorType<Error> = AxiosError<Error>;
export type BodyType<BodyData> = BodyData;