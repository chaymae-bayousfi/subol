import { HeartPulse , BookOpenText } from "lucide-react";
import safetyimage from "@/images/first-aidImage.jpg";

function headsection() {
    return (
        <section id="home" className="relative isolate items-center overflow-hidden rounded-2xl bg-cover bg-[center_60%]"
                style={{ backgroundImage: `url(${safetyimage})` }}>
        <div className="absolute inset-0 -z-10 bg-black/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />
        <div className="mx-auto w-full max-w-1xl">
            <div className="lg:px-15 lg:py-4">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-orange-200 backdrop-blur-sm">
                    <HeartPulse size={15} className="text-orange-200" />
                    Be prepared for the unexpected.
                </div>
                <h1 className="text-6xl font-semibold font-serif lg:text-6xl">
                    Safety & First Aid.
                </h1>
                <h2 className="mt-3 block text-2xl font-serif italic text-orange-200">
                    Adventure starts with preparation.
                </h2>
                <p className="mt-3 text-stone-300 text-sm sm:text-base">
                    Explore essential safety guidelines, first aid tips, 
                    and emergency advice to make every camping trip safer 
                    and more enjoyable. Certified protocols for high altitudes, 
                    deep Sahara corridors, and rugged trail emergencies.
                </p>
                <div className=" inline-flex items-center gap-2 mt-7 text-[#2D6E10] text-xs font-semibold uppercase  tracking-widest">
                    <BookOpenText size={15} className="text-[#2D6E10]" />
                    19 Field Operational Manuals Loaded
                </div>
            </div>
        </div>
        </section>
    );
}

export default headsection;