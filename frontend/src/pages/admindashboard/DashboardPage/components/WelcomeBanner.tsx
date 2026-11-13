import welcomImage from "@/images/adminwelcome.png";

export default function WelcomeBanner() {

    return (
        <section 
            className="relative flex min-h-[152px] items-center overflow-hidden rounded-2xl bg-cover bg-center p-8 md:p-10"
            style={{
                backgroundImage: `url(${welcomImage})`,
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-emerald/60 to-black/20" />
            <div className="relative z-10 max-w-2xl">
                <h1 className="font-serif text-3xl text-white md:text-4xl">
                    Welcome back, {" "}
                    <span className="italic text-orange-200">
                        Admin
                    </span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 md:text-base">
                   Here's what's happening on SUBOL today. 
                </p>
            </div>
        </section>
    );
}