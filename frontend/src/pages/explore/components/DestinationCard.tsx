//import { url } from "inspector";
import destiantionImg from "../../../assets/destiantionImg.jpg"
import { MapPin } from 'lucide-react';


function DestinationCard(){
    return(
        <section className="mt-6 mx-8" >
            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Featured bivouac Destination 
            </h1>
        <div className="w-[350px] overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${destiantionImg})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            Beach Escape
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            ROUADI
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            Rouadi, Al Hociema
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Beach Makram
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Makram Beach is a hidden coastal escape surrounded by 
        the beautiful Rif Mountains and the clear blue waters
        of the Mediterranean Sea. Known for its natural scenery 
        and peaceful atmosphere, it is an ideal destination for
        visitors looking to disconnect from busy city life
        and enjoy nature. Its secluded setting makes it especially
        </p>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            swimming
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            fishing
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 text-[11px] font-medium tracking-wider text-white">
            walking
        </span>
        <div>
        <span className="block text-xs mx-4 mt-3 uppercase tracking-wider text-white/50 font-medium"> 
            Duration
        </span>
        <span className="text-white mx-4 mb-8 font-semibold text-sm"> 
            From 1 to 3 Days</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            Peace & quiet</span>
        </div>
        </div>
        </section>
    )

}
export default DestinationCard;




{/*<div>
            <span className="block text-xs uppercase tracking-wider text-white/50 font-medium">
              Duration
            </span>
            <span className="text-white font-semibold text-sm">
              From 1 to 3 Days
            </span>
          </div>

          {/* Right Side: Green Badge (Not a button) */}
        //  <span className="bg-[#1c3024] text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
        //    Peace & quiet
        //  </span>
        //</div>*/}



//import destiantionImg from "../../../assets/destiantionImg.jpg";

//function DestinationCard() {
//  return (
//    // Changed mx-8 to max-w-7xl mx-auto for better centering
//    <section className="mt-10 max-w-7xl mx-auto px-4">
//      <h1 className="font-bold leading-tight text-2xl md:text-3xl mb-6">
//        Featured bivouac Destination
//      </h1>

//      {/* Card Container: Fixed width, dark background, rounded corners */}
//      <div className="w-[350px] overflow-hidden rounded-2xl bg-[#0d1210] border border-white/5">
        
//        {/* IMAGE SECTION */}
//        <div
//          className="relative h-[220px] w-full bg-cover bg-center flex flex-col justify-between p-4"
//          style={{ backgroundImage: `url(${destiantionImg})` }}
//        >
//          {/* Dark gradient overlay so text is readable */}
//          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          
//          {/* Top Tags */}
//          <div className="relative z-10 flex items-center gap-2">
//            <span className="rounded-full border border-white/20 bg-black/70 px-3 py-1 text-[10px] font-medium tracking-wider text-white uppercase backdrop-blur-sm">
//              Beach Escape
//            </span>
//            <span className="rounded-full border border-white/20 bg-black/70 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-300 uppercase backdrop-blur-sm">
//              Rouadi
//            </span>
//          </div>
//        </div>

//        {/* CONTENT SECTION */}
//        <div className="p-5 flex flex-col gap-3">
          
//          {/* Location Line (Added a fake pin icon using an SVG) */}
//          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/70 uppercase">
//            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
//              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
//            </svg>
//            Makram Coast, Morocco
//          </div>

//          {/* Title */}
//          <h2 className="font-semibold text-xl text-white tracking-wide">
//            Beach Makram
//          </h2>

//          {/* Shortened Description */}
//          <p className="text-sm leading-relaxed text-white/60 line-clamp-3">
//            A hidden coastal escape surrounded by the beautiful Rif Mountains and 
//            clear Mediterranean waters. Ideal for disconnecting from busy city 
//            life and enjoying nature's secluded setting.
//          </p>

//          {/* Tags (Pills) */}
//          <div className="flex flex-wrap gap-2 mt-1">
//            <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80">
//              Coastal
//            </span>
//            <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80">
//              Wild Camping
//            </span>
//            <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80">
//              Swimming
//            </span>
//          </div>

//          {/* Footer: Duration & Button */}
//          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
//            <div>
//              <p className="text-[10px] tracking-wider text-white/50 uppercase">Duration</p>
//              <p className="text-sm font-medium text-white">From 1 to 2 Days</p>
//            </div>
//            {/* Button styled like the right side (dark green with border) */}
//            <button className="rounded-lg bg-emerald-900/40 px-4 py-2 text-xs font-bold tracking-wider text-emerald-300 border border-emerald-500/30 hover:bg-emerald-900/60 transition-colors uppercase">
//              Explore
//            </button>
//          </div>

//        </div>
//      </div>
//    </section>
//  );
//}

//export default DestinationCard;