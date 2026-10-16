import { Mountain } from "lucide-react";

export default function Logo() {
    return (
        <section>
            <a href="/" className="flex shrink-0 items-center gap-2.5 no-underline" aria-label="Subol Morocco home"> 
                    <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded border border-[#405844] bg-[#1c3025] text-[#a6c8ac]">
                        <Mountain size={27} strokeWidth={1.4} />

                        <span className="absolute bottom-0.5 left-3 rotate-[-45deg] text-lg text-[#d0c6a5]">
                          ~~
                        </span>

                    </span>

                    <span className="flex flex-col">
                      <span className="font-serif text-[27px] font-bold leading-none tracking-[2px] text-[#f1f1ed]">
                        SUBOL
                      </span>
                      <span className="mt-1 text-[11px] font-medium leading-none tracking-[3px] text-[#c3c7c3]">
                        MOROCCO
                      </span>
                    </span>
                </a>
        </section>
    );
}