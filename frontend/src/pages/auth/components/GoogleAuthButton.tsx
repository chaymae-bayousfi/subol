import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";

type GoogleAuthButtonProps = {
    onClick: ()=> void;
    isLoading?: boolean;
};

export default function GoogleAuthButton({
    onClick,
    isLoading = false,
}: GoogleAuthButtonProps){
    return(
        <Button
            type="button"
            variant="outline"
            onClick={onClick}
            disabled={isLoading}
            className="h-12 w-full rounded-lg border-[#344339] bg-[#171e19] text-white hover:bg-[#202b23] hover:text-white"
        >
            <FcGoogle size={20} />
            <span>
                {isLoading ? "connecting..." : "Continue with Google"}
            </span>
        </Button>
    );
}