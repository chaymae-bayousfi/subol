import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

type Role = "USER" | "ADMIN" | "MODERATOR";

interface ProtectedRouteProps {
    allowedRoles?: Role[];
}

export default function ProtectedRoute({allowedRoles}: ProtectedRouteProps){
    const {accessToken, user, isInitializing} = useAuth();

    
    if (isInitializing) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#101412]">
                <div className="flex flex-col items-center gap-5">

                    <div className="relative flex h-16 w-16 items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-2 border-[#303b33]" />

                        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#e7a17b]" />

                        <div className="h-2.5 w-2.5 rounded-full bg-[#a6cdb0]" />
                    </div>

                    <div className="text-center">
                        <h2 className="font-serif text-xl font-semibold tracking-wide text-[#e7e9e5]">
                            SUBOL
                        </h2>

                        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#a6cdb0]">
                            Preparing your journey
                        </p>
                    </div>

                    <div className="h-1 w-32 overflow-hidden rounded-full bg-[#303b33]">
                        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#e7a17b]" />
                    </div>

                </div>
            </div>
        );
    }

    if(!accessToken){
        return <Navigate to="/login" replace />;
    }

    if(allowedRoles && !allowedRoles.includes(user?.role?.name as Role)){
        if(user?.role.name === "USER"){
            return <Navigate to="/dashboard" replace />
        }

        return <Navigate to="/admin/dashboard" replace />
    }
    return <Outlet />;
}
