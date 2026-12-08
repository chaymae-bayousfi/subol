import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import AuthLayout from "./components/AuthLayout";
import forgotpasswordimage from "@/images/forgotpasswordimage.png";
import AuthInpute from "./components/AuthInput";
import PasswordStrength from "./components/PasswordStrength";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState, type FormEvent } from "react";

export default function ResetPasswordPage(){

    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");


    async function handleSubmit(event:FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSuccess("");


        if(!token){
            setError("missing reset link.");
            return;
        }

        if(password.length < 8){
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (!/[0-9]/.test(password)) {
            setError("Password must contain at least one number.");
            return;
        }

        if (!/[^A-Za-z0-9]/.test(password)) {
            setError("Password must contain at least one special character.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try{
            const response = await fetch("http://localhost:3000/auth/reset-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        token,
                        newPassword: password,
                    }),
                }
            );

            const data = await response.json();

            if(!response.ok){
                setError(
                    Array.isArray(data.message) ? data.message.join(", ") : data.message || "Password reset failed. Please try again."
                );
                return;
            }

            setSuccess("Your password has been reset successfully!");

            setPassword("");
            setConfirmPassword("");
        }catch (error){
            console.error("Reset password error:", error);
            setError("Unable to connect to the server. Please try again.");
        }finally{
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            imageSrc={forgotpasswordimage}
            subtitle="Secure Account Recovery"
            title="Restore your expedition access."
            quote="Your next adventure starts with a secure account."
        >
            <div className="flex min-h-[480px] w-full flex-col justify-center rounded-2xl border border-[#2b342e] bg-[#1d211f] px-10 py-10 shadow-xl sm:px-10 sm:py-10">

                <div>
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#d49a72]">
                        <ShieldCheck size={15} />
                        Account Verification
                    </div>

                    <h2 className="font-serif text-3xl font-semibold text-[#e7e9e5] sm:text-4xl">
                        Create a new password
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#b1bab3] sm:text-base">
                        Choose a strong password to keep your SUBOL account secure.
                    </p>
                </div>

                {success && (
                    <div className="mb-5 rounded-lg border border-[#405844] bg-[#17271e] px-4 py-3 text-sm text-[#a9c9ad]">
                        {success}
                        <button
                        type="button"
                        onClick={() => navigate("/login", { replace: true })}
                        className="ml-2 font-semibold underline hover:text-white"
                        >
                        Login now
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-10 space-y-10">
                    <div className="space-y-3">
                        <AuthInpute
                        label="New Password"
                        type="password"
                        placeholder="Enter your new password"
                        icon={LockKeyhole}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        />

                        <PasswordStrength password={password} />
                    </div>

                    <AuthInpute
                        label="Confirm New Password"
                        type="password"
                        placeholder="Confirm your new password"
                        icon={LockKeyhole}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        error={
                        confirmPassword && password !== confirmPassword
                            ? "Passwords do not match."
                            : undefined
                        }
                        required
                    />

                    {error && (
                        <p className="text-sm text-red-400">{error}</p>
                    )}

                    <Button
                        type="submit"
                        disabled={isLoading || !!success}
                        className="h-12 w-full bg-[#1d4933] text-white hover:bg-[#285b40] disabled:opacity-60"
                        >
                        {isLoading ? "Resetting Password..." : "Reset Password"}
                        {!isLoading && <ArrowRight size={17} className="ml-2" />}
                    </Button>
                </form>
            </div>
        </AuthLayout>
    )
}