import { ArrowUpRight, Compass, TentTree, BadgeCheck, Mountain,} from "lucide-react";
import heroImage from "../../../assets/hero-camping.jpg";

function HeroSection(){
    return (
        <section className="relative isolate flex min-h-[calc(100vh-80px)] items-center overflow-hidden bg-[#101512] bg-cover bg-center px-6 py-16 text-white md:px-12 lg:px-16"
                style={{ backgroundImage: `url(${heroImage})` }}>
          {/* Dark overlay */}
          <div className="absolute inset-0 -z-10 bg-black/65" />

          {/* Extra gradient for readable text */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />

          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-4xl">
              {/* Introductory label */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-stone-200 backdrop-blur-sm">
                <Compass size={15} className="text-orange-300" />
                Explore Morocco Differently
              </div>

              {/* Main heading */}
              <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                Discover Morocco.
                <span className="mt-1 block font-serif italic text-orange-300">
                  Escape the Ordinary.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8">
                Plan unforgettable camping and bivouac adventures, discover
                breathtaking landscapes, and connect with people who share
                your passion for the outdoors.
              </p>

              {/* Action buttons */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a href="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244b35] px-6 py-4 font-medium text-white transition hover:bg-[#326446] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300">
                    Start Your Adventure
                    <ArrowUpRight size={18} />
                </a>

                <a href="#destinations"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-6 py-4 font-medium text-white backdrop-blur-sm transition hover:bg-white/20">
                    <Compass size={18} />
                    Explore Destinations
                </a>
              </div>

              {/* Keywords */}
              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium uppercase tracking-[0.16em] text-stone-300">
                <span>Discover</span>
                <span className="text-orange-300">•</span>
                <span>Plan</span>
                <span className="text-orange-300">•</span>
                <span>Explore</span>
                <span className="text-orange-300">•</span>
                <span>Connect</span>
              </div>
            </div>

            {/* Highlights bar */}
            <div className="mt-12 grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#141815]/90 p-5 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-3 lg:gap-8 lg:p-7">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-[#244b35] p-3 text-green-100">
                  <TentTree size={25} />
                </div>
                <div>
                  <p className="text-xl font-semibold">Discover</p>
                  <p className="mt-1 text-sm text-stone-400">
                    Campsites and hidden places
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-[#56351f] p-3 text-orange-200">
                  <BadgeCheck size={25} />
                </div>
                <div>
                  <p className="text-xl font-semibold">Plan</p>
                  <p className="mt-1 text-sm text-stone-400">
                    Organize your next trip
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-stone-200">
                  <Mountain size={25} />
                </div>
                <div>
                  <p className="text-xl font-semibold">Connect</p>
                  <p className="mt-1 text-sm text-stone-400">
                    Meet fellow adventurers
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
    );
}
export default HeroSection;