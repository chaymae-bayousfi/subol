import { HeartPulse } from "lucide-react";
import safetyimage from "@/images/first-aidImage.jpg";

function headsection() {
    return (
        <section id="home" className="relative isolate flex min-h-[calc(60vh-80px)] items-center overflow-hidden bg-[#101512] bg-cover bg-center px-6 py-16 text-white md:px-12 lg:px-16"
                style={{ backgroundImage: `url(${safetyimage})` }}>
        <div className="absolute inset-0 -z-10 bg-black/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />
        <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-stone-200 backdrop-blur-sm">
                <HeartPulse size={15} className="text-orange-300" />
                Be prepared for the unexpected.
            </div>
                <div className="p-6">
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                        Safety & First Aid.
                    </h1>
                    <h2 className="mt-1 block text-5xl font-semibold  font-serif italic text-orange-300">
                        Adventure starts with preparation.
                    </h2>
                    <p className="mt-9 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8">
                        Explore essential safety guidelines, first aid tips, and emergency advice to make every camping trip safer and more enjoyable.
                    </p>
                </div>
            </div>
        </div>

        </section>
    );
}

export default headsection;