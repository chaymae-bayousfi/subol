import { ArrowRight, CheckCircle2, CreditCard, Zap } from "lucide-react";

export default function LandingFinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#0b0f0d] px-4 py-20 sm:px-6 lg:py-28 border border-[#2e3934]">
      {/* Subtle topographic lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.08]"
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-80 115 C130 45 290 170 500 112 S870 42 1110 100 S1390 160 1520 90"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M-70 220 C160 145 300 280 530 215 S850 145 1110 210 S1380 275 1510 205"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M-70 330 C150 255 310 390 540 325 S850 255 1120 320 S1380 390 1510 315"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M-70 440 C170 365 330 500 560 435 S870 365 1130 430 S1380 500 1510 425"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative mx-auto max-w-5xl rounded-2xl border border-white/[0.04] bg-[#1a1e1c]/95 px-6 py-12 text-center shadow-2xl shadow-black/20 sm:px-10 sm:py-14 lg:px-16">
        <p className="mx-auto mb-6 inline-flex items-center rounded-full bg-[#1e432f] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a8c5b2] sm:text-xs">
          Join the Moroccan wilderness network
        </p>

        <h2 className="font-serif text-4xl leading-tight tracking-tight text-[#eeeeeb] sm:text-5xl lg:text-6xl">
          Ready to Explore?
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#c1c6c2] sm:text-lg sm:leading-8">
          Create your SUBOL account today and discover outdoor destinations,
          plan trips with friends, and share your adventures with a community of
          travelers.
        </p>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href="/register"
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#214b35] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#dce9df] transition hover:bg-[#2b6043] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9ab9a4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1e1c]"
          >
            Create Free Account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/login"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#272b29] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#e5e7e5] transition hover:bg-[#343a36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1e1c]"
          >
            Log In
          </a>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 text-xs tracking-wide text-[#c0c8c2] sm:flex-row sm:gap-5">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#a8c5b2]" />
            Free account
          </span>
          <span className="hidden text-white/20 sm:inline">•</span>
          <span className="inline-flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#a8c5b2]" />
            No credit card required
          </span>
          <span className="hidden text-white/20 sm:inline">•</span>
          <span className="inline-flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#a8c5b2]" />
            Plan your next adventure
          </span>
        </div>
      </div>
    </section>
  );
}
