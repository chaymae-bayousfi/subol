import Friends from "@/images/friends.png";
import { TentTree } from 'lucide-react';

export default function Desc() {

    

    return (
        <section 
            className="relative flex min-h-[270px] items-center overflow-hidden rounded-2xl bg-cover bg-center p-8 md:p-10"
            style={{
                backgroundImage: `url(${Friends})`,
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
            <div className="relative z-10 max-w-2xl">
                <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#D9A477]/15 px-4 py-2 text-xs font-semibold uppercase tracking-widest ">
                    <TentTree size={18} />
                    YOUR TRAVEL BUDDIES
                </span>
                <h1 className="font-serif text-3xl text-white md:text-4xl">
                    Friends & Explorers
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 md:text-base">
                   Good friends make every adventure better.
                   Connect, share experiences, and plan your next journey together. 
                </p>

                <p className="mt-4 font-serif text-xl italic text-[#D9A477]">
                    “Better together.”
                </p>
            </div>
        </section>
    );
}