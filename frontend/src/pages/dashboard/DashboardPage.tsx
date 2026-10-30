import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function DashboardPage(){
    const {logout} = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", {replace: true});
    }

    return (
        <div>
            <h1>DashboardPage</h1>
            <button type="button" onClick={handleLogout} >
                Louout
            </button>
        </div>
    );
}