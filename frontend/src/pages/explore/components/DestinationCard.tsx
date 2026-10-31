//import { url } from "inspector";
import beachMakram from "../../../images/beachMakram.jpg"
import fahssLmahr from "../../../images/fahssLmahr.jpg"
import Merzouga from "../../../images/Merzouga.jpg"
import { MapPin } from 'lucide-react';



function DestinationCard(){
    return(
        <section className="mt-6 mx-8" >

            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Featured bivouac Destination 
            </h1>
        
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
        
        <div className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${beachMakram})`}}>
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
        Makram Beach is a hidden coastal escape surrounded 
        by the beautiful Rif Mountains and the clear blue waters
        of the Mediterranean Sea. Known for its natural scenery 
        and peaceful atmosphere, it is an ideal destination for 
        visitors looking to disconnect from busy city life and 
        enjoy nature. Its secluded setting makes it especially
        appealing for relaxing by the sea, enjoying the sound
        of the waves, and spending quiet moments with family
        or friends.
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
        <span className="text-white mx-4 font-semibold text-sm whitespace-nowrap"> 
            From 1 to 3 Days</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            Summer</span>
        </div>
        </div>
        <div className="w-full min-w-0  overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${fahssLmahr})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            Mountain Escape
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            Tetouan
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            Tetouan, Village Sadina 
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Fahss Lmahr
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Discover the natural beauty of Fahs Lamhar, a peaceful mountain plateau near
        Tetouan, surrounded by green hills, rocky landscapes, and breathtaking views.
        Visitors can explore the area, enjoy the fresh mountain air, and hike up to 
        the summit of Jbel Lbyed (Jbel Labyad), where they can admire panoramic views
        of the surrounding mountains, the Mediterranean coast, and Smir Dam. It's a 
        perfect escape for hiking, photography
        </p>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            Hiking
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            Photography
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 text-[11px] font-medium tracking-wider text-white">
            Montain Trekking
        </span>
        <div>
        <span className="block text-xs mx-4 mt-3 uppercase tracking-wider text-white/50 font-medium"> 
            Duration
        </span>
        <span className="text-white mx-4 font-semibold text-sm whitespace-nowrap"> 
            From 1 to 3 Days</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            Winter</span>
        </div>
        </div>
        <div className="w-full min-w-0  overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${Merzouga})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            Desert Adventure
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            Erg Chebbi
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            Merzouga, Erg Chebbi
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Erg Chebbi
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Discover the breathtaking beauty of Merzouga-Erg Chebbi,
        where vast golden sand dunes stretch across the Sahara 
        Desert. Enjoy camel rides at sunset, try sandboarding on
        the dunes, or explore the desert on a 4*4 adventure. As
        night falls, relax at a desert camp, enjoy traditional 
        music, and admire the star-filled sky. It's a perfect 
        destination for adventure, peaceful moments, and an 
        unforgettable camping experience in Morocco.
        </p>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            Camel Trekking
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 mx-2 text-[11px] font-medium tracking-wider text-white">
            Sandboarding
        </span>
        <span className="rounded-md bg-[#202322]/95 px-3 py-2 pt-2 text-[11px] font-medium tracking-wider text-white">
            Stargazing
        </span>
        <div>
        <span className="block text-xs mx-4 mt-3 uppercase tracking-wider text-white/50 font-medium"> 
            Duration
        </span>
        <span className="text-white mx-4 font-semibold text-sm whitespace-nowrap"> 
            From 1 to 3 Days</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            Spring/Autumn</span>
        </div>
        </div>
            </div>
        </section>
    )

}
export default DestinationCard;
