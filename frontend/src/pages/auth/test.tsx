
import type { ReactNode } from "react";
import AuthHeader from "./AuthHeader";

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#0b100d] text-[#e5e7e3]">
      <AuthHeader />

      <main className="grid min-h-[calc(100vh-66px)] grid-cols-1 lg:grid-cols-2">
        {/* Left visual panel */}
        <section className="relative hidden min-h-[600px] overflow-hidden border-r border-[#29342c] lg:flex lg:flex-col lg:justify-end">
          <img
            src="/images/auth-camping.jpg"
            alt="Camping beneath the stars in Morocco"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#080c09] via-[#080c09]/65 to-[#080c09]/20" />

          <div className="relative z-10 max-w-2xl p-10 xl:p-16">
            <span className="inline-flex rounded-md border border-[#526b56] bg-[#17271e]/80 px-3 py-2 text-xs uppercase tracking-widest text-[#c0d5c3]">
              Your next adventure starts here
            </span>

            <h1 className="mt-6 font-serif text-4xl leading-tight xl:text-5xl">
              Sanctuary above the timberline.
            </h1>

            <blockquote className="mt-5 border-l-2 border-[#d49a72] pl-4 text-base italic leading-7 text-[#c4cac5]">
              “From high-altitude Atlas plateaus to silent desert dunes,
              connect with people who share your reverence for the wilderness.”
            </blockquote>

            <div className="mt-12 border-t border-white/10 pt-6">
              <p className="font-medium text-white">
                Explore Morocco, one adventure at a time.
              </p>
              <p className="mt-2 text-sm leading-6 text-[#b7bdb8]">
                Find destinations, plan outdoor escapes, and discover the
                beauty of Morocco with Subol.
              </p>
            </div>
          </div>
        </section>

        {/* Right panel: page-specific content */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-10 xl:px-14">
          <div className="w-full max-w-[520px]">{children}</div>
        </section>
      </main>
    </div>
  );
}
