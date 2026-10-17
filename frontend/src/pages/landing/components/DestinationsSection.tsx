
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../../context/AuthContext";
import { ArrowRight } from "lucide-react";
import highAtlasImage from "../../../images/hero-camping.jpg";
import saharaImage from "../../../images/sahara.png";
import akchourImage from "../../../images/akchour.png";
import ifraneImage from "../../../images/ifrane.png";

const destinations = [
  {
    id: 1,
    name: "The High Atlas Mountains",
    region: "Marrakech-Safi · High Atlas",
    type: "Mountain · Hiking",
    description:
      "Discover dramatic mountain peaks, scenic trails, and peaceful camping spots beneath the Atlas sky.",
    image: highAtlasImage,
    alt: "Camping tent in the High Atlas Mountains",
  },
  {
    id: 2,
    name: "Sahara Eternal Dunes",
    region: "Merzouga · Erg Chebbi",
    type: "Desert · Bivouac",
    description:
      "Explore golden dunes, experience desert sunsets, and spend a memorable night beneath the stars.",
    image: saharaImage,
    alt: "Golden sand dunes in the Moroccan Sahara",
  },
  {
    id: 3,
    name: "Akchour Gorges & Pools",
    region: "Chefchaouen · Rif Mountains",
    type: "Nature · Waterfalls",
    description:
      "Enjoy lush mountain landscapes, beautiful waterfalls, and natural pools surrounded by greenery.",
    image: akchourImage,
    alt: "Waterfall surrounded by green vegetation in Akchour",
  },
  {
    id: 4,
    name: "Ifrane Cedar Woodlands",
    region: "Ifrane · Middle Atlas",
    type: "Forest · Trekking",
    description:
      "Discover peaceful cedar forests, woodland trails, and refreshing mountain air.",
    image: ifraneImage,
    alt: "Cedar forest in the Middle Atlas near Ifrane",
  },
];

export default function DestinationsSection() {
  // const navigate = useNavigate();
  // const { user } = useAuth();

  // const handleExploreAll = () => {
  //   if (!user) {
  //     navigate("/login");
  //     return;
  //   }

  //   navigate("/destinations");
  // };

  return (
    <section
      id="destinations"
      className="relative overflow-hidden border-y border-[#35483a]/60  from-[#17221a] via-[#131b15] to-[#101612] px-6 py-20 text-[#e5e7e3] sm:px-10 lg:px-[4.3%] lg:py-24"
    >
      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/3 h-80 w-80 rounded-full bg-[#344d39]/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1400px]">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#d49a72]">
            Discover Morocco
          </p>

          <h2 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
            Find Your Next Escape
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c0c8c1] sm:text-base">
            From the peaks of the Atlas to the golden Sahara dunes,
            discover remarkable places for your next outdoor adventure.
          </p>
        </div>

        {/* Four destination cards: two per row */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {destinations.map((destination) => (
            <article
              key={destination.id}
              className="group relative min-h-[340px] overflow-hidden rounded-2xl border border-[#405044]/60 bg-[#1b261e] shadow-[0_12px_35px_rgba(0,0,0,0.18)] sm:min-h-[390px] lg:min-h-[420px]"
            >
              <img
                src={destination.image}
                alt={destination.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark overlay makes text readable */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080c09] via-[#080c09]/35 to-black/10" />

              <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5 sm:p-6">
                <span className="rounded-full border border-[#c0d5c3]/20 bg-[#111b14]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1.3px] text-[#c0d5c3] sm:text-xs">
                  {destination.type}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <p className="mb-2 text-xs font-medium tracking-wide text-[#e5b18c] sm:text-sm">
                  {destination.region}
                </p>

                <h3 className="font-serif text-2xl leading-tight text-white sm:text-3xl">
                  {destination.name}
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[#d4d8d3]">
                  {destination.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Explore all destinations */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            // onClick={handleExploreAll}
            className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-[#526b56]/50 bg-[#26372b] px-6 py-4 text-sm font-semibold tracking-wide text-[#e0e9e1] transition-colors hover:border-[#76917a] hover:bg-[#344b38] focus:outline-none focus:ring-2 focus:ring-[#b5d8c0] focus:ring-offset-2 focus:ring-offset-[#131b15] sm:w-auto sm:min-w-[360px]"
          >
            EXPLORE ALL MOROCCAN DESTINATIONS
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
