import type { ReactNode } from "react";
import AuthHeader from "./AuthHeader";
import { MountainSnow } from 'lucide-react';

type AuthLayoutProps = {
    children: ReactNode;
    imageSrc: string;
    subtitle: string;
    title: string;
    quote: string;
};

export default function AuthLayout({
    children,
    imageSrc,
    subtitle,
    title,
    quote,
}: AuthLayoutProps){
    return(
        <div className="flex min-h-screen flex-col bg-[#0c100e] text-[#e5e7e3] ">

            <AuthHeader />

            <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">

                
            <section className="relative hidden  overflow-hidden border-r border-[#29342c] lg:flex lg:flex-col">
                <img
                    src={imageSrc}
                    alt="Moroccan outdoor adventure"
                    className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#080c09] via-[#080c09]/60 to-[#080c09]/20" />

                <div className="relative z-10 flex flex-1 flex-col px-10 py-10 xl:px-14">

                    <div className="flex justify-start">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#101413]/90 px-3 py-1.5 text-[15px] font-medium uppercase tracking-[0.16em] text-[#d4d8d4]">
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#e7a17b]" />
                            BIVOUAC & EXPEDITIONS   
                        </span>
                    </div>
                    
                    <div className="flex flex-1 flex-col justify-center">
                        <span className="inline-flex w-fit items-center gap-2 rounded-md border border-[#405844] bg-[#17271e]/80 px-3 py-2 text-xs uppercase tracking-widest text-[#c0d5c3]">
                            <MountainSnow size="0.95rem" />
                            {subtitle}
                        </span>

                        <h1 className="mt-6 font-serif text-4xl leading-tight xl:text-5xl">
                            {title}
                        </h1>

                        <blockquote className="mt-5 border-l-2 border-[#d49a72] pl-4 text-base italic leading-7 text-[#c4cac5]">
                            "{quote}"
                        </blockquote>
                    </div>

                    
                    <div className="mt-8 border-t border-white/10 pt-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#405844] bg-[#17271e]/80">
                            <MountainSnow size="1.15rem" className="text-[#a9c9ad]" />
                            </div>

                            <div>
                            <p className="font-medium tracking-wide text-white">
                                Discover Morocco with Subol.
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#b7bdb8]">
                                Find your next escape. Make it unforgettable.
                            </p>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#91b79a]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#91b79a]" />
                            <span>Made for the wild</span>
                            <span className="mx-1 text-white/20">•</span>
                            <span>Rooted in Morocco</span>
                        </div>
                    </div>

                </div>
            </section>


                <section className="flex min-w-0 items-center justify-center px-5 py-8 lg:px-8 lg:py-10 xl:px-12">
                    <div className="w-full max-w-2xl xl:max-w-3xl">
                        {children}
                    </div>
                </section>
            </main>
        </div>
    );
}