//import { url } from "inspector";
import destiantionImg from "../../../assets/destiantionImg.jpg"


function DestinationCard(){
    return(
        <section className="mt-6 mx-8" >
            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Featured bivouac Destination 
            </h1>
        <div className="w-[350px] overflow-hidden rounded-3xl">

        <div className="relative flex h-[400px] w-[350px] mx-2 rounded-3xl overflow-hidden bg-[#101512] bg-cover bg-center px-6 pb-24 pt-8 text-white md:px-12 lg:px-18"
        style={{backgroundImage:`url(${destiantionImg})`}}>
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 flex items-center gap-8 -mt-70 -mx-6">
        <div className="relative z-10 w-fit -mx-1 rounded-full border border-white/20 bg-black/90 px-3 py-1">
        <p className="text-xs font-medium tracking-widest text-white">
            BEACH ESCAPE
        </p>
        </div>
        <div className="relative z-10 -mx-1 w-fit rounded-full border border-white/20 bg-black/90 px-3 py-1">
        <p className="text-xs font-medium tracking-widest text-orange-300">
            ROUADI
        </p>
        </div>
        </div>
        </div>
        <h1 className="font-bold leading-tight md:text-2xl mx-3 mb-4">
            beach Makram
        </h1>
        <p className="max-w-2xl text-lg -mt-3 leading-7 text-white/90 md:text-xl">
        Makram Beach is a hidden coastal escape surrounded by 
        the beautiful Rif Mountains and the clear blue waters
        of the Mediterranean Sea. Known for its natural scenery 
        and peaceful atmosphere, it is an ideal destination for
        visitors looking to disconnect from busy city life
        and enjoy nature. Its secluded setting makes it especially
        </p>
        </div>
        </section>
    )

}
export default DestinationCard;

