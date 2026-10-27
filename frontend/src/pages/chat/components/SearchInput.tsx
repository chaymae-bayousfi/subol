import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search,User, Users } from "lucide-react";



export function InputSearch()
{   return(
    <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search by (@username or name)"
            className="pl-9"
          />
        </div>
      </div>
);
    
}



export function ButtonsD() {
  return (
    <div className="flex gap-2 px-4 pb-4">
      <Button className="flex-1 gap-2 rounded-xl bg-[#1f3d2b] hover:bg-[#2a5139]">
        <User size={16} />
        DIRECT
      </Button>

      <Button
        variant="outline"
        className="flex-1 gap-2 rounded-xl border-white/10 bg-white/5 text-white hover:bg-white/10">
        <Users size={16} />
        GROUPS
      </Button>
    </div>
  );
}

