import {  useId, useState } from "react";
import type { ComponentType, InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Allow all standard HTML input props except "size", which we exclude to avoid conflicts.
type AutheInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size">& {
    label: string;
    error?: string;
    icon?: ComponentType<{size?: number; className?: string}>;
};
export default function AuthInpute({
    id,
    label,
    error,
    icon: Icon,//renaming during destructuring
    type = "text",
    className = "",
    ...props
}: AutheInputProps){
    const generatedId = useId();
    const InputId = id ?? generatedId;

    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword && showPassword ? "text" : type;

    return(
        <div className="w-full space-y-2"> 
            <Label htmlFor={InputId} className="text-xs font-medium uppercase tracking-wide text-[#b7c0b9]">
                {label}
            </Label>
            <div className="relative">
                {Icon && (
                    <Icon size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#91a397]" />
                )}

                <Input 
                    {...props}
                    id={InputId}
                    type = {inputType}
                    className={`
                        h-12
                        w-full rounded-lg border border-[#344339]
                        bg-[#171e19] text-sm text-[#e5e7e3]
                        placeholder:text-[#77857a]
                        transition-colors duration-200
                        hover:border-[#526857]
                        focus-visible:border-[#91b79a]
                        focus-visible:ring-2
                        focus-visible:ring-[#91b79a]/20
                        ${Icon ? "pl-10" : "px-4"}
                        ${isPassword ? "pr-11" : ""}
                        ${className}
                    `}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={()=>setShowPassword((prev)=>!prev)}
                        className="absolute inset-y-0 right-3 flex items-center justify-center text-[#91a397] transition-colors hover:text-white focus-visible:rounded focus-visible:outline-2 focus-visible:outline-[#91b79a]"
                    >
                        {showPassword ? (
                            <EyeOff size={18} />
                        ) : (
                            <Eye size={18} />
                        )}
                    </button>
                )}
            </div>

            {error &&(
                <p id={`${InputId}-error`} role="alert" className="text-xs text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}