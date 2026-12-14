import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import loginImage from "@/images/loginImage.png"
import AuthLayout from "./components/AuthLayout";
import GoogleAuthButton from "./components/GoogleAuthButton";
import AuthInpute from "./components/AuthInput";
import { useAuth } from "@/context/useAuth";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Mail, LockKeyhole, Info, X} from 'lucide-react';

// import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

type LoginForm = {
    email: string;
    password: string;
};

export default function LoginPage(){

    const [searchParams] = useSearchParams();

    const googleError = searchParams.get("error");

    const navigate = useNavigate();

    const [form, setForm] = useState<LoginForm>({
        email: "",
        password: "",
    });

    // const [rememberMe, setRememberMe] = useState(false);

    const [errors, setErrors] = useState<
        Partial<Record<keyof LoginForm , string>>
    >({});

    const [authError, setAuthError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { login, accessToken, user, isInitializing } = useAuth();

    if (!isInitializing && accessToken && user) {
        const home = user.role.name === "USER"
            ? "/dashboard"
            : "/admin/dashboard";

        return <Navigate to={home} replace />;
    }

    function updateField(field: keyof LoginForm, value: string){
        setForm((previous)=>({
            ...previous,
            [field]: value,
        }));

        setErrors((previous)=>({
            ...previous,
            [field]: undefined,
        }));

        setAuthError("");
    }


    async function handelSubmit(event: FormEvent<HTMLFormElement>){
        event.preventDefault();

        if (isInitializing || isLoading) {
            return;
        }
        const newErrors: typeof errors = {};
        if(!form.email.trim())
            newErrors.email = "Enter your email address";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            newErrors.email = "Enter a valid email address";

        if(!form.password.trim())
            newErrors.password="Enter a password";

        setErrors(newErrors);

        if(Object.keys(newErrors).length > 0)
            return;

        const loginData = {
            email: form.email,
            password: form.password,
        };

        setAuthError("");
        setIsLoading(true);
        try{
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(loginData),
            });
            const data = await response.json();
            if(!response.ok){
                setAuthError(
                    Array.isArray(data.message)
                    ? data.message.join(", ")
                    : data.message || "Login failed. Please try again."
                );
                return;
            }

            const accessToken = data.access_token;
            if(typeof accessToken !== "string" || !accessToken) {
                setAuthError("Invalid authentication response.");
                return;
            }
            const currentUser = await login(accessToken);
            const role = currentUser.role.name;

            if(role === "USER"){
                navigate("/dashboard", {replace: true});
            } else if (role === "ADMIN" || role === "MODERATOR"){
                navigate("/admin/dashboard", {replace: true});
            } else {
                setAuthError("Unknown user role. Please contact support.");
            }
            
        } catch {
            setAuthError("Unable to connect to the server. Please try again.");
        } finally {
            setIsLoading(false);
        }

    }

    function handelGoogleRegister(){
        window.location.href = "/api/auth/google";
    }

    return (
        <AuthLayout
            imageSrc={loginImage}
            subtitle="ATLAS RANGE SANCTUARY"
            title="“Escape the ordinary. Return to the wilderness.”"
            quote="Access high-altitude shelters, verified mountain waypoints, and
                    curated bivouacs across the High Atlas and Jbel Toubkal massif."
        >
            <div className="w-full rounded-2xl border border-[#2b342e] bg-[#1d211f] px-6 py-8 shadow-xl sm:px-10 sm:py-10">
                <div className="mb-7">
                    <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#e7a17b]">
                        <span className="h-2 w-2  rounded-full bg-[#e7a17b]" />
                            EXPEDITION MEMBER ENTRY
                    </div>

                    <h2 className="font-serif text-3xl font-semibold text-[#e7e9e5] sm:text-4xl">
                        Welcome back
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#b1bab3] sm:text-base">
                        Continue your journey with SUBOL.
                    </p>
                </div>

                {authError && (
                    <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#75482c] bg-[#41291c] px-4 py-3 text-[#f3b38c]">
                        <Info size={19} className="mt-0.5 shrink-0"/>

                        <div className="flex-1">
                            <p className="text-sm font-semibold">
                               Authentication Notice 
                            </p>
                            <p className="mt-1 text-sm">
                                {authError}
                            </p>
                        </div>

                        <button type="button" 
                                onClick={()=>setAuthError("")}
                                className="text-[#f3b38c] hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}


                {googleError === "google_auth_failed" && (
                    <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#75482c] bg-[#41291c] px-4 py-3 text-[#f3b38c]">
                        <Info size={19} className="mt-0.5 shrink-0" />

                        <div className="flex-1">
                            <p className="text-sm font-semibold">
                                Google Sign-in Failed
                            </p>
                            <p className="mt-1 text-sm">
                                Unable to sign in with Google. Please try again or use your email and password.
                            </p>
                        </div>
                    </div>
                )}

                <form onSubmit={handelSubmit} noValidate className="space-y-5">
                    <AuthInpute
                        label="email address"
                        type="email"
                        icon={Mail}
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(event)=>
                            updateField("email", event.target.value)
                        }
                        error={errors.email}
                    />

                    <AuthInpute 
                        label="password"
                        type="password"
                        icon={LockKeyhole}
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={(event)=>
                            updateField("password", event.target.value)
                        }
                        error={errors.password}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        {/* <div className="flex items-center gap-2">
                            <Checkbox 
                                id="remember-me"
                                onCheckedChange={(checked: boolean | "indeterminate")=>{
                                    setRememberMe(checked===true)
                                }}
                                className="border-[#647669] data-[state=checked]:border-[#e7a17b] data-[state=checked]:bg-[#e7a17b]"
                            />
                            <label htmlFor="remember-me" className="cursor-pointer text-[#b1bab3]">
                                Remember me
                            </label>
                        </div> */}

                        <Link 
                            to="/forgot-password" 
                            className="text-sm font-medium text-[#e7a17b] hover:text-[#f5c4a6]">
                            Forgot password?
                        </Link>
                    </div>

                    <Button 
                        type="submit"
                        disabled= {isLoading || isInitializing}
                        className="h-12 w-full rounded-lg bg-[#204b32] font-semibold uppercase tracking-wide text-[#e7efe9] hover:bg-[#2c6343]"
                    >
                        {isInitializing && !isLoading ? "Initializing..." : ""}
                        {isLoading ? "Login..." : "LOG IN"}
                        {!isLoading && <ArrowRight size={17} />}
                    </Button>

                    <div className="flex items-center gap-3 py-1">
                        <div className="h-px flex-1 bg-[#303b33]" />
                        <span className="text-xs font-medium uppercase text-[#b1bab3]">
                        OR
                        </span>
                        <div className="h-px flex-1 bg-[#303b33]" />
                    </div>

                    <GoogleAuthButton onClick={handelGoogleRegister} />

                    <div className="border-t border-[#303b33] pt-6 text-center text-sm text-[#b1bab3]">
                        <p>Don’t have an account ? {" "}</p>
                        <Link to="/register" className="font-semibold text-[#a6cdb0] hover:text-white">
                            Create one
                        </Link>
                    </div>
                </form>

            </div>

            <p className="mt-4 text-center text-[0.65rem] uppercase tracking-[0.12em] text-[#77847a]">
               <span>© 2025 SUBOL EXspanEDITIONS LTD</span>
               <span></span>
            </p>
        </AuthLayout>
    )
}