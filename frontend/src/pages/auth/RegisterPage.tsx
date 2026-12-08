import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import registerImage from "@/images/register_img.png";

import AuthLayout from "./components/AuthLayout";
import GoogleAuthButton from "./components/GoogleAuthButton";
import PasswordStrength from "./components/PasswordStrength";
import AuthInpute from "./components/AuthInput";

import { ArrowRight,UserRoundCheck,  AtSign, Mail, LockKeyhole, Info, X} from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

type RegisterForm = {
   firstName: string;
   lastName: string;
   userName: string;
   email: string;
   password: string;
   confirmPassword: string;
}
export default function RegisterPage(){

   const navigate = useNavigate();
   const [form, setForm] = useState<RegisterForm>({
      firstName: "",
      lastName: "",
      userName: "",
      email: "",
      password: "",
      confirmPassword: "",
   });

   const [acceptedTerms, setAcceptedTerms] = useState(false);
   // Store optional error messages for each form field and the terms checkbox.
   const [errors, setErrors] = useState<
      Partial<Record<keyof RegisterForm | "terms", string>>
   >({});
   const [authError, setAuthError] = useState("");
   const [isLoading, setIsLoading] = useState(false);

   function updateField(field: keyof RegisterForm, value: string){
      setForm((previous) => ({
         ...previous,
         [field]: value,
      }));

      setErrors((previous) => ({
         ...previous,
         [field]: undefined,
      }));

      setAuthError("");
   }

   async function handelSubmit(event: FormEvent<HTMLFormElement>){
      event.preventDefault();

      const newErrors: typeof errors = {};
      
      if(!form.firstName.trim() )
         newErrors.firstName="Fisrt name is required";
      if(form.firstName.length < 2)
         newErrors.firstName="First name must be at least 2 characters long";

      if(!form.lastName.trim())
         newErrors.lastName="Last name is required";
      if(form.lastName.length < 2)
         newErrors.lastName="Last name must be at least 2 characters long";

      if(!form.userName.trim())
         newErrors.userName="Username is required";
      if(form.userName.length < 3)
         newErrors.userName="Username must be at least 3 characters long";
      if(form.userName.length > 30)
         newErrors.userName="Username must be no more than 20 characters long";

      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
         newErrors.email="Enter a valid email address";

      if(form.password.length < 8)
         newErrors.password="Password must contain at least 8 characters";
      if(!/[0-9]/.test(form.password))
         newErrors.password="Password must contain at least one number";
      if(!/[^A-Za-z0-9]/.test(form.password))
         newErrors.password="Password must contain at least one special character";
      if(!form.password)
         newErrors.password="Password is required";

      if(form.password !== form.confirmPassword)
         newErrors.confirmPassword="Passwords do not match";
      
      if(!acceptedTerms)
         newErrors.terms = "You must accept the terms";
      
      setErrors(newErrors);
      
      if(Object.keys(newErrors).length > 0)
         return;

      const registerData = {
         email: form.email,
         password: form.password,
         firstName: form.firstName,
         lastName: form.lastName,
         userName: form.userName,
      };
      
      setAuthError("");
      setIsLoading(true);
      try {
         const response = await fetch("http://localhost:3000/auth/register", {
            method: "POST",
            headers: {
               "content-type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(registerData),
         });
         console.log("status: ",response.status);

         const data = await response.json();
         if(!response.ok){
            setAuthError(
               Array.isArray(data.message)
                  ? data.message.join(", ")
                  : data.message || "Registration failed. Please try again."
            );
            return;
         }

         navigate("/login", {replace: true});
      } catch (error){
         console.error("error connecting to backend: ", error);
         setAuthError("Unable to connect to the server. Please try again.");
      } finally {
         setIsLoading(false);
      }
   }

   function handelGoogleRegister(){
      window.location.href = "http://localhost:3000/auth/google";
   }

    return (
       <AuthLayout 
       imageSrc={registerImage}
       subtitle="YOUR NEXT ADVENTURE STARTS HERE"
       title="Sanctuary above the timberline."
       quote="From high-altitude Atlas plateaus to silent desert dunes,
       connect with people who share your reverence for the
       wilderness."
       >
         <div className="w-full  rounded-2xl border border-[#2b342e] bg-[#1d211f] px-10 py-12 shadow-xl">
            <div className="flex items-center">
               <UserRoundCheck size="1rem"/>
               <span className="px-2 mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#e5a47f]">
                  BIVOUAC REGISTRY
               </span>
            </div>

            <h2 className="font-serif text-4xl font-semibold text-[#e7e9e5]">
               Create your SUBOL account
            </h2>

            <p className="mt-2 text-base leading-relaxed text-[#b1bab3]">
               Start discovering remote camps and planning your next
               Moroccan expedition.
            </p>

            <div className="mt-6">
               <GoogleAuthButton onClick={handelGoogleRegister} />
            </div>

            <div className="my-6 flex items-center gap-3">
               <div className="h-px flex-1 bg-[#303b33]" />
               <span className="text-[0.7rem] font-medium uppercase tracking-wide text-[#b1bab3]">
                  OR REGISTER WITH EMAIL
               </span>
               <div className="h-px flex-1 bg-[#303b33]" />
            </div>

            {authError && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#75482c] bg-[#41291c] px-4 py-3 text-[#f3b38c]">
               <Info size={19} className="mt-0.5 shrink-0" />

               <div className="flex-1">
                  <p className="text-sm font-semibold">
                  Registration Notice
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
            <form onSubmit={handelSubmit} noValidate className="space-y-5">
               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 ">
                  <AuthInpute 
                     label="First name" 
                     placeholder="Enter your first name"
                     value={form.firstName}
                     onChange={(event) => 
                        updateField("firstName", event.target.value)
                     }
                     error={errors.firstName}
                  />

                  <AuthInpute 
                     label="last name" 
                     placeholder="Enter your last name" 
                     value={form.lastName}
                     onChange={(event)=>
                        updateField("lastName", event.target.value)
                     }
                     error={errors.lastName}
                  />
               </div>

               <AuthInpute 
                  label="user name" 
                  icon={AtSign} 
                  placeholder="Choose a username" 
                  value={form.userName}
                  onChange={(event)=>
                     updateField("userName", event.target.value)
                  }
                  error={errors.userName}
               />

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

               <div className="space-y-2">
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

                  <PasswordStrength password={form.password}/>
               </div>

               <AuthInpute 
                  label="Confirm Password" 
                  type="password" 
                  icon={LockKeyhole} 
                  placeholder="Confirm your password" 
                  value={form.confirmPassword}
                  onChange={(event)=>
                     updateField("confirmPassword", event.target.value)
                  }
                  error={errors.confirmPassword}
               />
               
               <div className="flex">
                  <Checkbox
                     id="register-terms"
                     checked={acceptedTerms}
                     onCheckedChange={(checked: boolean | "indeterminate") =>{
                        setAcceptedTerms(checked===true);
                        setErrors((previous)=>({
                           ...previous,
                           terms: undefined,
                        }));
                     }}
                     className="mt-1 mx-1 border-[#647669] data-[state=checked]:border-[#94bfa1] data-[state=checked]:bg-[#94bfa1]"
                  />
                  <label htmlFor="register-terms">
                     I agree to the {" "}
                     <Link to="/terms" className="text-[#d5dfd6] underline">
                        Terms of Service
                     </Link>
                     , Wilderness Safety Protocol, and {" "}
                     <Link to="/privacy" className="text-[#d5dfd6] underline">
                        Privacy Policy
                     </Link>
                     .
                  </label>
               </div>

                 {errors.terms && (
                     <p className="text-xs text-red-400">
                        {errors.terms}
                     </p>
                  )}

               <Button 
                  type="submit"
                  disabled= {isLoading}
                  className="h-14 w-full rounded-lg bg-[#204b32] font-semibold uppercase tracking-wide text-[#e7efe9] hover:bg-[#2c6343]"
               >
                  {isLoading ? "Creating account..." : "Create Account"}
                  {!isLoading && <ArrowRight size={17} />}
               </Button>
            </form>

            <div className="mt-6 border-t border-[#303b33] pt-5 text-center text-sm text-[#b1bab3]">
               <p>Already have an account?</p>
               <Link to="/login" className="font-semibold text-[#a6cdb0] hover:text-white">
                  Log in
               </Link>
            </div>
         </div>

         <p className="mt-4 text-center text-[0.65rem] uppercase tracking-[0.12em] text-[#77847a]">
            Secured by Subol authentication
         </p>
      </AuthLayout>    
    );
}