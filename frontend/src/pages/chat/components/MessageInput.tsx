
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";


interface InputBasicProps {
  onSend: (content: string) => void | Promise<void>;
}

export function InputBasic({ onSend }: InputBasicProps) {
  const [text, setText] = useState("");

  async function handleSend() {
    const content = text.trim();

    if (!content) return;

    await onSend(content);
    setText("");
  }

  return (
    <div className="flex items-center gap-2">
      <Input placeholder="Enter text" value={text} onChange={(event)=>setText(event.target.value) }
      onKeyDown={(event)=>
      {
        if(event.key === "Enter")
        {
          event.preventDefault()
          handleSend()
        }
      }
      }
      />

      <Button onClick={handleSend} disabled={!text.trim()}
      className="h-9 font-mono rounded-xl  px-6 py-3 text-base bg-[#1f3d2b] hover:bg-[#2a5139]">
        Send
      </Button>
    </div>
  );
}

