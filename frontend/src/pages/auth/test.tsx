
import type { ReactNode } from "react";
import AuthHeader from "./AuthHeader";
import { MountainSnow } from "lucide-react";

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
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#c9d7c9_0%,#d7c7b3_50%,#819b8a_100%)] px-4 py-5 text-[#e5e7e3] sm:px-6 sm:py-8 lg:px-10 lg:py-10">

      {/* Main centered card */}
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1500px] flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#0c100e] shadow-[0_25px_80px_rgba(0,0,0,0.28)]">

        {/* Shared header */}
        <AuthHeader />

        {/* Two-column layout */}
        <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">

          {/* Left: Image */}
          <section className="relative hidden min-h-[650px] overflow-hidden lg:flex lg:flex-col">

            <img
              src={imageSrc}
              alt="Moroccan outdoor adventure"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080c09]/95 via-[#080c09]/45 to-[#080c09]/20" />

            <div className="relative z-10 flex flex-1 flex-col px-8 py-9 xl:px-12">

              {/* Top badge */}
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#101413]/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#d4d8d4]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e7a17b]" />
                  BIVOUAC & EXPEDITIONS
                </span>
              </div>

              {/* Image heading */}
              <div className="flex flex-1 flex-col justify-center">
                <span className="inline-flex w-fit items-center gap-2 rounded-md border border-[#405844] bg-[#17271e]/80 px-3 py-2 text-xs uppercase tracking-widest text-[#c0d5c3]">
                  <MountainSnow size={15} />
                  {subtitle}
                </span>

                <h1 className="mt-6 font-serif text-4xl leading-tight xl:text-5xl">
                  {title}
                </h1>

                <blockquote className="mt-5 border-l-2 border-[#d49a72] pl-4 text-base italic leading-7 text-[#c4cac5]">
                  "{quote}"
                </blockquote>
              </div>

              {/* Bottom information */}
              <div className="mt-8 border-t border-white/10 pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#405844] bg-[#17271e]/80">
                    <MountainSnow size={18} className="text-[#a9c9ad]" />
                  </div>

                  <div>
                    <p className="font-medium text-white">
                      Discover Morocco with Subol.
                    </p>
                    <p className="mt-1 text-sm text-[#b7bdb8]">
                      Find your next escape. Make it unforgettable.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#91b79a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#91b79a]" />
                  <span>Made for the wild</span>
                  <span className="text-white/20">•</span>
                  <span>Rooted in Morocco</span>
                </div>
              </div>

            </div>
          </section>

          {/* Right: Form */}
          <section className="flex min-w-0 items-center justify-center px-5 py-10 sm:px-8 lg:px-10 lg:py-12 xl:px-12">
            <div className="w-full max-w-[560px]">
              {children}
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}
