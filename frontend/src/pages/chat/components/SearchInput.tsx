import { Button } from "@/components/ui/button";
import { User, Users } from "lucide-react";


export type ChatTab = "DIRECT" | "GROUP";


const activeCls = "flex-1 gap-2 rounded-xl bg-[#1f3d2b] hover:bg-[#2a5139]";
const idleCls = "flex-1 gap-2 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10";


export function ButtonsD({ active, onChange }: { active: ChatTab; onChange: (tab: ChatTab) => void }) {
  return (
    <div className="flex gap-2">
      <Button className={active === "DIRECT" ? activeCls : idleCls} onClick={() => onChange("DIRECT")}>
        <User size={16} />
        DIRECT
      </Button>

      <Button className={active === "GROUP" ? activeCls : idleCls} onClick={() => onChange("GROUP")}>
        <Users size={16} />
        GROUPS
      </Button>
    </div>
  );
}

