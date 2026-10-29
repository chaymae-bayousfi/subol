import { createContext, useState, type ReactNode } from "react";


type AuthContextType = {
    accessToken: string | null;
    login: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children} : {children: ReactNode}){
    const [accessToken, setAccessToken] = useState<string | null>(null);

    function login(token: string){
        setAccessToken(token);
    }

    function logout(){
        setAccessToken(null);
    }

    return(
        <AuthContext.Provider value={{accessToken, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}