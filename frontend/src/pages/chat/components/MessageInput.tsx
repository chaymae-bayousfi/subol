
import { useEffect, useRef, useState } from "react";
import { Paperclip, X, FileText, Image } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface InputBasicProps {
  onSend: (content: string) => void | Promise<void>;
}

export function InputBasic({ onSend }: InputBasicProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previews = files.map((file) => ({
    file,
    url: file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null,
  }));

  useEffect(() => {
    return () => {
      previews.forEach((preview) => {
        if (preview.url) URL.revokeObjectURL(preview.url);
      });
    };
  }, [files]);

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);

    const validFiles = selectedFiles.filter((file) => {
      const maxSize = 5 * 1024 * 1024;

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf",
        "text/plain",
      ];

      return (
        file.size <= maxSize &&
        allowedTypes.includes(file.type)
      );
    });

    setFiles((prev) => [...prev, ...validFiles]);

    // Allow selecting the same file again later.
    event.target.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSend() {
    const content = text.trim();

    if (!content && files.length === 0) return;

    // We will upload files and send the message here.
    // For now, this is where the upload logic will go.

    await onSend(content);
    setText("");
    setFiles([]);
  }

  return (
    <div className="flex flex-col gap-3">

      {/* Selected files */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {previews.map((preview, index) => (
            <div
              key={`${preview.file.name}-${index}`}
              className="relative rounded-xl border p-2"
            >
              {preview.url ? (
                <img
                  src={preview.url}
                  alt={preview.file.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 flex-col items-center justify-center">
                  <FileText />
                  <span className="max-w-20 truncate text-xs">
                    {preview.file.name}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => removeFile(index)}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Message input */}
      <div className="flex items-center gap-2">

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
          hidden
          onChange={handleFileSelection}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip />
        </Button>

        <Input
          placeholder="Enter a message..."
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSend();
            }
          }}
        />

        <Button
          onClick={handleSend}
          disabled={!text.trim() && files.length === 0}
        >
          Send
        </Button>
      </div>
    </div>
  );
}
