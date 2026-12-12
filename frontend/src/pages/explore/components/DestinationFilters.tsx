import { Search, ChevronDown, X } from "lucide-react"
type DestinationFiltersProps={
    destination:string;
    setDestination:(value: string) => void;
    activity:string;
    setActivity:(value: string) => void;
    region:string;
    setRegion:(value: string) => void;
    season:string;
    setSeason:(value: string) => void;
    activities:{id:string; name:string}[]
};



function DestinationFilters({
    destination,
    setDestination,
    activity,
    setActivity,
    region,
    setRegion,
    season,
    setSeason,
    activities
    }:DestinationFiltersProps) {
    return(

        <section className="mt-6 mx-6">
        <div className="flex items-center gap-4 rounded-2xl bg-[#191e1b] p-4">
            <Search size={26} className="shrink-0 text-[#aeb8b0]" />
            <input
                type="text"
                placeholder="search destination ..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-lg text-white  placeholder:text-[#aeb8b0]" />
            
            <button 
                type="button"
                //onClick={()=> console.log(destination)}
                onClick={()=> setDestination("")}
                className="shrink-0 rounded-3xl bg-[#b9d8b1] px-3 py-3 font-medium text-[#19251d]">
                    <X size={18} />
                </button>
        </div>
        <div className ="mt-6 flex  w-full items-center gap-4">

        <div className="relative flex flex-1 items-center">
            <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="appearance-none w-full rounded-xl outline-none bg-[#191e1b] px-8 py-4 pr-12 text-white"> 
                    <option value="">region</option>
                    <option value="TANGER_TETOUAN_ALHOCEIMA">Tanger-Tetouan-Al Hoceima</option>
                    <option value="ORIENTAL">Oriental</option>
                    <option value="FES_MEKNES">Fes-Meknes</option>
                    <option value="RABAT_SALE_KENITRA">Rabat-Sale-Kenitra</option>
                    <option value="BENI MELLAAL_KHENIFRA">Beni Mellal-Khenifra</option>
                    <option value="CASABLANCA_SETTAT">Casablanca-Settat</option>
                    <option value="MARRAKECH_SAFI">Marrakech-Safi</option>
                    <option value="DRAA_TAFILALET">Draa Tafilalet</option>
                    <option value="SOUS_MASSA">Sous Massa</option>
                    <option value="GUELMIM_OUED_NOUN">Guelmim-Oued Noun</option>
                    <option value="LAAYOUNE_SAKIA_ELHAMRA">Laayoune-Sakia El Hamra</option>
                    <option value="DAKHLA_OUED_ED_DHAB">Dakhla-oued Ed Dhab</option> 
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
        <div className="relative flex flex-1 items-center">
            <select 
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="appearance-none w-full pr-12 rounded-xl outline-none bg-[#191e1b] px-8 py-4 text-white">    
                    <option value="">All activities</option>
                    {(activities ?? []).map((item) => (
                        <option key={item.id} value={item.name}>
                            {item.name}
                        </option>
                    ))}
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
            <div className="relative flex flex-1 items-center">
            <select 
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="appearance-none w-full rounded-xl outline-none bg-[#191e1b] px-8 py-4 pr-12 text-white"> 
                    <option value="">Season</option>
                    <option value="SPRING">Spring</option>
                    <option value="SUMMER" >Summer</option>
                    <option value="AUTUMN" >Autumn</option>
                    <option value="WINTER" >Winter</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
            </div>
    </section>
            );
}
export default DestinationFilters;

