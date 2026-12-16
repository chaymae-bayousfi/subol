
import { Compass, Trees } from "lucide-react";
import Logo from "@/components/logo";
import { useNavigate } from "react-router-dom";


function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen overflow-hidden bg-[#0B100E] text-[#F1F0E9]">

      <header className="flex h-[4.125rem] items-center justify-between border-b border-[#29312b] px-5 sm:px-8 lg:px-12">
            <Logo />
      
            <div className="flex items-center gap-5 sm:gap-8">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="text-xs font-medium uppercase tracking-wider text-[#c4cac5] transition-colors hover:text-white sm:text-sm"
              >
                ← Go Back
              </button>
            </div>
      </header>

      <section className="relative flex min-h-[calc(100vh-4.125rem)] items-center justify-center overflow-hidden px-5 py-12">

        <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#214D3A]/20 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#D8A16A]/10 blur-[100px]" />

        <div className="relative z-10 w-full max-w-3xl">

          <div className="overflow-hidden rounded-2xl border border-[#29332D] bg-[#111713] shadow-2xl">

            <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-b from-[#17231F] to-[#111713] sm:h-80">

              <div className="absolute right-[18%] top-10 h-20 w-20 rounded-full bg-[#D99B60]/10 blur-2xl" />

              <svg
                viewBox="0 0 800 300"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M0 240 L120 120 L190 190 L310 65 L430 205 L540 105 L650 195 L730 125 L800 210 L800 300 L0 300Z"
                  fill="#263B30"
                />

                <path
                  d="M0 265 L150 175 L250 230 L390 125 L510 235 L650 155 L800 245 L800 300 L0 300Z"
                  fill="#1B2C23"
                />

                <path
                  d="M310 65 L345 105 L330 96 L310 112 L295 98Z"
                  fill="#D8C6A5"
                  opacity="0.35"
                />

                <path
                  d="M540 105 L565 140 L548 130 L535 145 L520 132Z"
                  fill="#D8C6A5"
                  opacity="0.25"
                />
              </svg>

              <div className="relative z-10 flex flex-col items-center">

                <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border border-[#526B55]/70 bg-[#111713]/80 shadow-xl backdrop-blur-sm">
                  <Compass
                    size={43}
                    strokeWidth={1.2}
                    className="text-[#EBA65F]"
                  />
                </div>

                <span className="text-7xl font-bold tracking-tight text-[#F1F0E9] sm:text-8xl">
                  404
                </span>

              </div>

              <Trees
                size={55}
                strokeWidth={1}
                className="absolute bottom-5 left-8 text-[#71866E]/50"
              />

              <Trees
                size={75}
                strokeWidth={1}
                className="absolute bottom-4 right-8 text-[#71866E]/40"
              />

            </div>

            <div className="px-6 pb-12 pt-8 text-center sm:px-14 sm:pb-14">

              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#526B55]/40 bg-[#193426]/50 px-4 py-2 text-[10px] font-medium tracking-[0.18em] text-[#D8C6A5]">
                <Compass size={13} />
                OFF THE TRAIL
              </span>

              <h1 className="text-3xl font-bold leading-tight text-[#F1F0E9] sm:text-4xl">
                Looks like you've
                <span className="block font-serif italic text-[#EBA65F]">
                  lost your trail.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#A9ADA5] sm:text-base">
                The page you're looking for doesn't exist or may
                have moved. Every adventure has a wrong turn.
                Sometimes, the best thing to do is find your way back.
              </p>

              {/* Footer */}
              <div className="mt-12 border-t border-[#29332D] pt-6">
                <p className="text-[10px] font-medium tracking-[0.25em] text-[#A9ADA5]">
                  DISCOVER
                  <span className="mx-2 text-[#EBA65F]">•</span>
                  PLAN
                  <span className="mx-2 text-[#EBA65F]">•</span>
                  EXPLORE
                  <span className="mx-2 text-[#EBA65F]">•</span>
                  CONNECT
                </p>
              </div>

            </div>
          </div>

          <p className="mt-6 text-center text-xs tracking-wide text-[#737B72]">
            SUBOL MOROCCO — YOUR NEXT ADVENTURE STARTS HERE.
          </p>

        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
