import forgotpasswordimage from "@/images/forgotpasswordimage.png";
import AuthLayout from "./components/AuthLayout";
import AuthInpute from "./components/AuthInput";
import {useState, type FormEvent} from "react";
import {Link} from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Mail, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage(){
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [authError, setAuthError] = useState("");
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    function handleEmailChange(value: string){
        setEmail(value);
        setEmailError("");
        setAuthError("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>){
        event.preventDefault();

        if(!email.trim()){
            setEmailError("Enter your email address");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
            setEmailError("Enter a valid email address");
            return;
        }

        setEmailError("");
        setAuthError("");
        setIsLoading(true);


        try {
            const response = await fetch("http://localhost:3000/auth/forgot-password", 
                {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({email}),
                }
            );

            const data = await response.json();

            if(!response.ok){
                setAuthError(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Unable to send the reset Link. Please try again.");
                return;
            }

            setIsSubmitted(true);
        }catch(error){
            console.error("Forgot Password Error:", error);
            setAuthError("Unable to connect to the server. Please try again.")
        }finally{
            setIsLoading(false);
        }

    }
    return (
        <AuthLayout
            imageSrc={forgotpasswordimage}
            subtitle="ACCOUNT RECOVERY"
            title="Find your way back."
            quote="Get back to your account and continue exploring Morocco's beautiful trails and outdoor places."
        >
            <div className="w-full rounded-2xl border border-[#2b342e] bg-[#1d211f] px-6 py-8 shadow-xl sm:px-10 sm:py-10">
            
                <div className="mb-12 flex items-center justify-between">
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#b1bab3] transition-colors hover:text-white"
                    >
                        <ArrowLeft size={16} />
                        Back to Subol
                    </Link>

                    <div className="flex items-center rounded-full border border-[#344339] bg-[#171e19] p-1 text-[10px] font-semibold">
                        <span className="rounded-full bg-[#344339] px-3 py-1.5 text-[#e5e7e3]">
                            Form
                        </span>

                        <span
                            className={`rounded-full px-3 py-1.5 ${
                                isSubmitted
                                    ? "bg-[#204b32] text-[#b9d9c0]"
                                    : "text-[#77847a]"
                            }`}
                        >
                            Sent
                        </span>
                    </div>
                </div>

                <div className="mb-7">
                    <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#e7a17b]">
                        <span className="h-2 w-2 rounded-full bg-[#e7a17b]" />
                        PASSWORD RECOVERY
                    </div>

                    <h2 className="font-serif text-3xl font-semibold text-[#e7e9e5] sm:text-4xl">
                        Forgot your password?
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-[#b1bab3]">
                        Enter your email and we'll send you a link to reset your password.
                    </p>
                </div>

                {authError && (
                    <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#75482c] bg-[#41291c] px-4 py-3 text-[#f3b38c]">
                        <Info size={19} className="mt-0.5 shrink-0" />

                        <div className="flex-1">
                            <p className="text-sm font-semibold">
                                Recovery Notice
                            </p>

                            <p className="mt-1 text-sm">
                                {authError}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setAuthError("")}
                            className="text-[#f3b38c] hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                {isSubmitted ? (
                    <div className="space-y-6">
                        <div className="flex items-start gap-3 rounded-lg border border-[#405844] bg-[#17271e] px-4 py-4 text-[#b9d9c0]">
                            <CheckCircle2
                                size={21}
                                className="mt-0.5 shrink-0"
                            />

                            <div>
                                <p className="text-sm font-semibold">
                                    Recovery request received
                                </p>

                                <p className="mt-2 text-sm leading-6 text-[#b1bab3]">
                                    If an account exists for this email,
                                    you will receive a password reset link.
                                    Please check your inbox.
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            onClick={() => {
                                setIsSubmitted(false);
                                setEmail("");
                            }}
                            className="h-12 w-full rounded-lg border border-[#405844] bg-transparent font-semibold text-[#b9d9c0] hover:bg-[#17271e]"
                        >
                            SEND ANOTHER REQUEST
                        </Button>
                    </div>
                ): (
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-6"
                    >
                        <AuthInpute
                            label="EMAIL"
                            type="email"
                            icon={Mail}
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) =>
                                handleEmailChange(event.target.value)
                            }
                            error={emailError}
                        />

                        <p className="-mt-3 text-xs leading-5 text-[#77847a]">
                            We'll send you a secure, one-time password
                            recovery link.
                        </p>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="h-12 w-full rounded-lg bg-[#204b32] font-semibold uppercase tracking-wide text-[#e7efe9] hover:bg-[#2c6343] disabled:opacity-60"
                        >
                            {isLoading ? "SENDING..." : "SEND RESET LINK"}

                            {!isLoading && <ArrowRight size={17} />}
                        </Button>
                    </form>
                )}

                <div className="mt-8 border-t border-[#303b33] pt-6 text-center text-sm text-[#b1bab3]">
                    <p>
                        Remember your password?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#a6cdb0] hover:text-white"
                        >
                            Log in <ArrowRight className="inline" size={14} />
                        </Link>
                    </p>
                </div>
            </div>

            <p className="mt-4 text-center text-[0.65rem] uppercase tracking-[0.12em] text-[#77847a]">
                © 2025 SUBOL EXPEDITIONS LTD
            </p>
        </AuthLayout>
    );
}