import {
    useState,
    useEffect,
    useRef,
    useCallback,
    type ReactNode,
} from "react";

import { AuthContext } from "./AuthContextValue";
import type { User , UploadOptions} from "./AuthContextValue";

const API_URL = "/api";

// Share one refresh request between simultaneous API calls.
let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const response = await fetch(`${API_URL}/auth/refresh`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Session refresh failed");
            }

            const data = await response.json();

            if (!data.access_token) {
                throw new Error("No access token returned");
            }

            return data.access_token as string;
        })().finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

// Decode the JWT payload to get its expiration time.
function getTokenExpiry(token: string): number | null {
    try {
        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return typeof payload.exp === "number"
            ? payload.exp * 1000
            : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    // Keep the latest token available without waiting for a React render.
    const tokenRef = useRef<string | null>(null);

    const updateToken = useCallback((token: string | null) => {
        tokenRef.current = token;
        setAccessToken(token);
    }, []);

    const clearSession = useCallback(() => {
        tokenRef.current = null;
        setAccessToken(null);
        setUser(null);
    }, []);

    const updateUser = useCallback((updatedUser: User) => {
        setUser(updatedUser);
    }, []);

    const fetchUser = useCallback(async (token: string): Promise<User> => {
        const response = await fetch(`${API_URL}/auth/me`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error("Failed to fetch user");
        }

        const data: User = await response.json();

        setUser(data);

        return data;
    }, []);


    // API requests automatically use the current access token.
    // If the token expires, refresh it and retry the request once.
    const apiFetch = useCallback(
        async (input: string, init: RequestInit = {}): Promise<Response> => {
            // All API endpoints must start after /api.
            const endpoint = input.startsWith("/") ? input : `/${input}`;
            const url = `${API_URL}${endpoint}`;

            const doFetch = (token: string | null) => {
                const headers = new Headers(init.headers);

                if (token) {
                    headers.set("Authorization", `Bearer ${token}`);
                } else {
                    headers.delete("Authorization");
                }

                return fetch(url, {
                    ...init,
                    headers,
                    credentials: "include",
                });
            };

            // Remember which token was used for this request.
            const tokenUsed = tokenRef.current;

            let response = await doFetch(tokenUsed);

            if (response.status === 401) {
                try {
                    let newToken: string;

                    // Another request may already have refreshed the token.
                    const latestToken = tokenRef.current;

                    if (latestToken && latestToken !== tokenUsed) {
                        newToken = latestToken;
                    } else {
                        newToken = await refreshAccessToken();
                        updateToken(newToken);
                    }

                    // Retry the original request with the new token.
                    response = await doFetch(newToken);

                    if (response.status === 401) {
                        clearSession();
                    }
                } catch {
                    clearSession();
                }
            }

            return response;
        },
        [updateToken, clearSession],
    );

    // Restore the user's session when the application starts.
    useEffect(() => {
        let cancelled = false;

        async function restoreSession() {
            try {
                const token = await refreshAccessToken();

                if (cancelled) {
                    return;
                }

                await fetchUser(token);

                if (!cancelled) {
                    updateToken(token);
                }
            } catch (error) {
                console.error("Session restoration failed:", error);

                if (!cancelled) {
                    clearSession();
                }
            } finally {
                if (!cancelled) {
                    setIsInitializing(false);
                }
            }
        }

        void restoreSession();

        return () => {
            cancelled = true;
        };
    }, [fetchUser, updateToken, clearSession]);

    // Refresh the access token shortly before it expires.
    useEffect(() => {
        if (!accessToken) {
            return;
        }

        const expiry = getTokenExpiry(accessToken);

        if (!expiry) {
            return;
        }

        const delay = Math.max(expiry - Date.now() - 30_000, 0);

        const timer = setTimeout(async () => {
            try {
                const newToken = await refreshAccessToken();
                updateToken(newToken);
            } catch (error) {
                console.error("Token refresh failed:", error);
                clearSession();
            }
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [accessToken, updateToken, clearSession]);

    async function login(token: string): Promise<User> {
        const currentUser = await fetchUser(token);

        updateToken(token);

        return currentUser;
    }

    async function logout(): Promise<void> {
        try {
            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Failed to logout from server");
            }
        } catch (error) {
            console.error("Error during logout:", error);
        } finally {
            clearSession();
        }
    }


    const apiUpload = useCallback(async <T,>(
        input: string,
        formData: FormData,
        options: UploadOptions = {},
	): Promise<T> => {
		const {
			method = "POST",
			onProgress,
		} = options;

		const endpoint = input.startsWith("/") ? input : `/${input}`;
		const url = `${API_URL}${endpoint}`;

		const sendRequest = (token: string | null): Promise<{
			status: number;
			data: unknown;
				}> => {
					return new Promise((resolve, reject) => {
						const xhr = new XMLHttpRequest();

						xhr.open(method, url);
						xhr.withCredentials = true;

						if (token) {
							xhr.setRequestHeader(
								"Authorization",
								`Bearer ${token}`,
							);
						}

						xhr.upload.addEventListener("progress", (event) => {
							if (event.lengthComputable) {
								const progress = Math.min(
									100,
									Math.round((event.loaded / event.total) * 100),
								);

								onProgress?.(progress);
							}
						});

						xhr.onload = () => {
							let data: unknown = null;

							try {
								data = xhr.responseText
									? JSON.parse(xhr.responseText)
									: null;
							} catch {
								reject(new Error("Invalid server response."));
								return;
							}

							resolve({
								status: xhr.status,
								data,
							});
						};

						xhr.onerror = () => {
							reject(new Error("Network error while uploading file."));
						};

						xhr.onabort = () => {
							reject(new Error("Upload was cancelled."));
						};

						xhr.send(formData);
					});
				};

		const tokenUsed = tokenRef.current;
		let result = await sendRequest(tokenUsed);

		if (result.status === 401) {
			try {
				const latestToken = tokenRef.current;

				const newToken =
					latestToken && latestToken !== tokenUsed
						? latestToken
						: await refreshAccessToken();

				updateToken(newToken);

				result = await sendRequest(newToken);

				if (result.status === 401) {
					clearSession();
				}
			} catch {
				clearSession();
				throw new Error("Your session has expired. Please log in again.");
			}
		}

		if (result.status < 200 || result.status >= 300) {
			const data = result.data as {
				message?: string | string[];
			} | null;

			const message = data?.message;

			throw new Error(
				Array.isArray(message)
					? message.join(", ")
					: message || `Upload failed (${result.status}).`,
			);
		}

		onProgress?.(100);

		return result.data as T;
	},
    [updateToken, clearSession],
);


    return (
        <AuthContext.Provider
            value={{
                accessToken,
                user,
                isInitializing,
                login,
                logout,
                apiFetch,
                updateUser,
				apiUpload
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
