import { Button } from "@/components/ui/button";
import { User, Users } from "lucide-react";


export function ButtonsD() {
  return (
    <div className="flex gap-2">
      <Button className="flex-1 gap-2 rounded-xl bg-[#1f3d2b] hover:bg-[#2a5139]">
        <User size={16} />
        DIRECT
      </Button>

      <Button
        variant="outline"
        className="flex-1 gap-2 rounded-xl border-white/10 bg-white/5 text-white hover:bg-white/10"
      >
        <Users size={16} />
        GROUPS
      </Button>
    </div>
  );
}

