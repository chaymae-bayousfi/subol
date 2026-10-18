import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

import Navbar from "./components/navbar";
import { cn } from "@/lib/utils"

type Message = { id: number; text: string; mine: boolean }

export default function ChatPage() {

  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Hey!", mine: false },
    { id: 2, text: "Hi, what's up?", mine: true },
  ])
  const [text, setText] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function send() {
    if (!text.trim()) return
    setMessages((m) => [...m, { id: Date.now(), text, mine: true }])
    setText("")
  }

  return (
    <>
    <Navbar />

    <div className="mx-auto flex h-svh max-w-2xl flex-col p-4">
      {/* messages */}
      <div className="flex-1 space-y-3 overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn("flex items-end gap-2", m.mine && "flex-row-reverse")}
          >
            <Avatar className="size-8">
              <AvatarFallback>{m.mine ? "ME" : "U"}</AvatarFallback>
            </Avatar>
            <div
              className={cn(
                "max-w-[70%] rounded-2xl px-4 py-2 text-sm",
                m.mine
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-muted rounded-bl-sm"
              )}
            >
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* input */}
      <div className="flex gap-2 pt-4">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type a message..."
        />
        <Button onClick={send}>Send</Button>
      </div>
    </div>
    </>
    
  )
}

