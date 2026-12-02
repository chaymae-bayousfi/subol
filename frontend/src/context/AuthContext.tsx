// import { createContext, useState, useEffect, type ReactNode } from "react";

// interface User {
//     id: string;
//     email: string;
//     isActive: boolean;
//     role: {
//         name: string;
//     };
//     profile: {
//         firstName: string,
//         lastName: string,
//         userName: string,
//         avatarUrl: string | null
//     } | null;
// }
// type AuthContextType = {
//     accessToken: string | null;
//     user: User | null;
//     isInitializing: boolean;
//     login: (token: string) => Promise<void>;
//     logout: () => Promise<void>;
// }

// export const AuthContext = createContext<AuthContextType | null>(null);

// let refreshPromise: Promise<string> | null = null;

// function refreshAccessToken(): Promise<string> {
//     if (!refreshPromise) {
//         refreshPromise = (async () => {
//             const response = await fetch(
//                 "http://localhost:3000/auth/refresh",
//                 {
//                     method: "POST",
//                     credentials: "include",
//                 }
//             );

//             const data = await response.json();

//             if (!response.ok) {
//                 throw new Error(
//                     data.message || "Session refresh failed"
//                 );
//             }

//             if (!data.access_token) {
//                 throw new Error("No access token returned");
//             }

//             return data.access_token;
//         })().finally(() => {
//             refreshPromise = null;
//         });
//     }

//     return refreshPromise;
// }

// export function AuthProvider({children} : {children: ReactNode}){
//     const [accessToken, setAccessToken] = useState<string | null>(null);
//     const [isInitializing, setIsInitializing] = useState(true);
//     const [user, setUser] = useState<User | null>(null);

//     // useEffect(()=>{
//     //     let cancelled = false;

//     //     async function restorSession() {
//     //         try {
//     //             const response = await fetch("http://localhost:3000/auth/refresh",
//     //                 {
//     //                     method: "POST",
//     //                     credentials: "include",
//     //                 }
//     //             );
//     //             if (!response.ok) {
//     //                 if (!cancelled) {
//     //                     setAccessToken(null);
//     //                     setUser(null);
//     //                 }
//     //                 return;
//     //             }

//     //             const data = await response.json();

//     //             if(!cancelled)
//     //             {
//     //                 setAccessToken(data.access_token);
//     //                 await fetchUser(data.access_token);
//     //             }

//     //         } catch (error){
//     //             console.error("Session restoration failed:", error);

//     //             if(!cancelled){
//     //                 setAccessToken(null);
//     //                 setUser(null);
//     //             }
//     //         } finally {
//     //             if(!cancelled)
//     //                 setIsInitializing(false);
//     //         }
//     //     }

//     //     void restorSession();

//     //     return () => {
//     //         cancelled = true;
//     //     };
//     //}, []);

//     useEffect(() => {
//     let cancelled = false;

//     async function restoreSession() {
//         try {
//             const token = await refreshAccessToken();

//             if (cancelled) return;

//             await fetchUser(token);

//             if (!cancelled) {
//                 setAccessToken(token);
//             }
//         } catch (error) {
//             console.error("Session restoration failed:", error);

//             if (!cancelled) {
//                 setAccessToken(null);
//                 setUser(null);
//             }
//         } finally {
//             if (!cancelled) {
//                 setIsInitializing(false);
//             }
//         }
//     }

//     void restoreSession();

//     return () => {
//         cancelled = true;
//     };
// }, []);


//     async function fetchUser(token: string){
//         const response = await fetch("http://localhost:3000/auth/me", {
//             method: "GET",
//             headers: {
//                 Authorization: `Bearer ${token}`,
//             },
//         });
//         if(!response.ok)
//             throw new Error("Failed to fetch user");

//         const data: User = await response.json();

//         setUser(data);
//     }
//     async function login(token: string){
//         await fetchUser(token);
//         setAccessToken(token);
//     }

//     async function logout(){
//         const response = await fetch("http://localhost:3000/auth/logout", {
//             method: "POST",
//             credentials: "include",
//         });

//         if (!response.ok) {
//             throw new Error("Logout failed");
//         }
//         setAccessToken(null);
//         setUser(null);
//     }

//     return(
//         <AuthContext.Provider value={{accessToken, user,isInitializing,  login, logout}}>
//             {children}
//         </AuthContext.Provider>
//     );
// }


import { createContext, useState, useEffect, type ReactNode } from "react";

interface User {
    id: string;
    email: string;
    isActive: boolean;
    role: {
        name: string;
    };
    profile: {
        firstName: string,
        lastName: string,
        userName: string,
        avatarUrl: string | null
    } | null;
}
type AuthContextType = {
    accessToken: string | null;
    user: User | null;
    isInitializing: boolean;
    login: (token: string) => Promise<User> ;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

// Partager un seul refresh entre les appels simultanés
let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const response = await fetch(
                "http://localhost:3000/auth/refresh",
                {
                    method: "POST",
                    credentials: "include",
                }
            );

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

export function AuthProvider({children} : {children: ReactNode}){
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    useEffect(()=>{
        let cancelled = false;

        async function restorSession() {
            try {
                const token = await refreshAccessToken();

                if (cancelled) return;

                await fetchUser(token);

                if (!cancelled) {
                    setAccessToken(token);
                }

            } catch (error){
                console.error("Session restoration failed:", error);

                if(!cancelled){
                    setAccessToken(null);
                    setUser(null);
                }
            } finally {
                if(!cancelled)
                    setIsInitializing(false);
            }
        }

        void restorSession();

        return () => {
            cancelled = true;
        };
    }, []);

    async function fetchUser(token: string): Promise<User> {
        const response = await fetch("http://localhost:3000/auth/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if(!response.ok)
            throw new Error("Failed to fetch user");

        const data: User = await response.json();

        setUser(data);

        return data;
    }
    async function login(token: string): Promise<User> {
        const currentUser = await fetchUser(token);
        setAccessToken(token);
        return currentUser;
    }

    async function logout(){
        const response = await fetch("http://localhost:3000/auth/logout", {
            method: "POST",
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Logout failed");
        }
        setAccessToken(null);
        setUser(null);
    }

    return(
        <AuthContext.Provider value={{accessToken, user,isInitializing,  login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}
