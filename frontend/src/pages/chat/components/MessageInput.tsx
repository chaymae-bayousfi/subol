
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function InputBasic() {
  return (
    <div className="flex items-center gap-2">
      <Input placeholder="Enter text" />

      <Button className="h-9 font-mono rounded-xl  px-6 py-3 text-base bg-[#1f3d2b] hover:bg-[#2a5139]">
        Send
      </Button>
    </div>
  );
}
