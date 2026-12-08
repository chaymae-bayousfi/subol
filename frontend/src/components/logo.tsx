import { Mountain } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5 no-underline">
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-[#405844] bg-[#1c3025] text-[#a6c8ac]">
        <Mountain className="h-[1.7rem] w-[1.7rem]" strokeWidth={1.4} />

        <span className="absolute bottom-0.5 left-3 rotate-[-45deg] text-lg text-[#d0c6a5]">
          ~~
        </span>
      </span>

      <span className="flex min-w-0 flex-col">
        <span className="font-serif text-[1.7rem] font-bold leading-none tracking-[0.12em] text-[#f1f1ed]">
          SUBOL
        </span>
        <span className="mt-1 text-[0.7rem] font-medium leading-none tracking-[0.25em] text-[#c3c7c3]">
          MOROCCO
        </span>
      </span>
    </div>
  );
}