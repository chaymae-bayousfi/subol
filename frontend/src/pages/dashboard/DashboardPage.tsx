import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";


export default function DashboardPage(){
    const {logout, user} = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try{
            await logout();
            navigate("/login", {replace: true});

        } catch(error){
            console.error("Logout request failed:", error);
        }
    }

    return (
        <div>
            <h1>DashboardPage</h1>
            <h1>Welcom back, {user?.profile?.firstName}</h1>
            <button type="button" onClick={handleLogout} >
                Louout
            </button>
        </div>
    );
}