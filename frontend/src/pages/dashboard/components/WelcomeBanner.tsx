import { useAuth } from "@/context/useAuth";
import welcomImage from "@/images/welcom.png";
import { TentTree } from 'lucide-react';

export default function WelcomeBanner() {
    const {user} = useAuth();

    const firstName = user?.profile?.firstName ?? "Explorer";

    return (
        <section 
            className="relative flex min-h-[270px] items-center overflow-hidden rounded-2xl bg-cover bg-center p-8 md:p-10"
            style={{
                backgroundImage: `url(${welcomImage})`,
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
            <div className="relative z-10 max-w-2xl">
                <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#D9A477]/15 px-4 py-2 text-xs font-semibold uppercase tracking-widest ">
                    <TentTree size={18} />
                    YOUR NEXT ADVENTURE AWAITS
                </span>
                <h1 className="font-serif text-3xl text-white md:text-4xl">
                    Welcome back, {" "}
                    <span className="italic text-emerald-200">
                        {firstName}
                    </span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 md:text-base">
                   New places, beautiful views, 
                   and unforgettable moments are waiting for you. 
                </p>

                <p className="mt-4 font-serif text-xl italic text-[#D9A477]">
                    “Collect moments, not things.”
                </p>
            </div>
        </section>
    );
}