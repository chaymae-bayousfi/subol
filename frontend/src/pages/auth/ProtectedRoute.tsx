import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/useAuth";


export default function ProtectedRoute(){
    const {accessToken, isInitializing} = useAuth();

    if(isInitializing){
        return <p>Loading...</p>;
    }
    if(!accessToken){
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
