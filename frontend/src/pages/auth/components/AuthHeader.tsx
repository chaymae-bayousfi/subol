import { Link } from "react-router-dom";
import Logo from "../../../components/logo";
import Dark_white from "../../../components/Dark_white";
export default function AuthHeader(){
    return (
        <header className="flex h-[66px]  items-center justify-between border-b border-[#29312b] px-5 sm:px-8 lg:px-12">
            <Logo />

            <div className="flex items-center gap-5 sm:gap-8">
                <Link to="/" className="text-xs font-medium uppercase tracking-wider text-[#c4cac5]  hover:text-white sm:text-sm">
                    ← Back to platform 
                </Link>
                <Dark_white />
            </div>
        </header>
    );
}
