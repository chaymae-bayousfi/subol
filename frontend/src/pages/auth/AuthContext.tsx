import { createContext, useState, useEffect, type ReactNode } from "react";


type AuthContextType = {
    accessToken: string | null;
    isInitializing: boolean;
    login: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children} : {children: ReactNode}){
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(()=>{
        let cancelled = false;

        async function restorSession() {
            try {
                const response = await fetch("http://localhost:3000/auth/refresh",
                    {
                        method: "POST",
                        credentials: "include",
                    }
                );
                if(!response.ok)
                    return;
    
                const data = await response.json();

                if(!cancelled)
                    setAccessToken(data.access_token);

            } catch (error){
                console.error("Session restoration failed:", error);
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
    
    function login(token: string){
        setAccessToken(token);
    }

    function logout(){
        setAccessToken(null);
    }

    return(
        <AuthContext.Provider value={{accessToken,isInitializing,  login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}