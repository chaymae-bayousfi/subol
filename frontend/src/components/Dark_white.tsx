import { Moon, Sun } from "lucide-react";
import { useState } from "react";

export default function Dark_white(){
    const [isDarkMode, setIsDarkMode]=useState(true);
    return(
        <button type="button" onClick={()=>setIsDarkMode(!isDarkMode)}
                aria-label="Toggle theme"
                className="hidden items-center gap-1 rounded-full border border-[#343b36] bg-[#242a26] p-1 sm:flex">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full ${
                !isDarkMode
                  ? "bg-[#254b34] text-[#b2d1b8]"
                  : "text-[#aab3ac]"
                }`}
            >
              <Sun size={17}/>
            </span>

            <span className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  isDarkMode
                    ? "bg-[#254b34] text-[#b2d1b8]"
                    : "text-[#aab3ac]"
                }`}
            >
              <Moon size={17} />
            </span>
        </button>
    );
}