"use client";

import { useRef, useState } from "react";
import { FileUp, X } from "lucide-react";

import { cn } from "@/lib/utils";

interface DropzoneProps {
  label: string;
  accept: string;
  files: File[];
  helperText: string;
  onFilesChange: (files: File[]) => void;
  multiple?: boolean;
}

export function Dropzone({ label, accept, files, helperText, onFilesChange, multiple = true }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function appendFiles(nextFiles: FileList | null) {
    if (!nextFiles) {
      return;
    }
    const merged = multiple ? [...files, ...Array.from(nextFiles)] : [nextFiles[0]];
    onFilesChange(merged.filter(Boolean) as File[]);
  }

  function removeFile(name: string) {
    onFilesChange(files.filter((file) => file.name !== name));
  }

  return (
    <div className="space-y-3">
      <button
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-4xl border border-dashed px-6 py-10 text-center transition",
          dragging ? "border-accent bg-accent/10" : "border-ink/20 bg-white/70 hover:border-accent/60 hover:bg-white",
        )}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          appendFiles(event.dataTransfer.files);
        }}
        type="button"
      >
        <FileUp className="h-8 w-8 text-accentDark" />
        <p className="mt-4 text-lg font-semibold text-ink">{label}</p>
        <p className="mt-2 max-w-md text-sm leading-6 text-ink/65">{helperText}</p>
      </button>
      <input
        ref={inputRef}
        accept={accept}
        className="hidden"
        multiple={multiple}
        onChange={(event) => appendFiles(event.target.files)}
        type="file"
      />
      <div className="space-y-2">
        {files.map((file) => (
          <div key={`${file.name}-${file.size}`} className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm">
            <div>
              <p className="font-medium text-ink">{file.name}</p>
              <p className="text-ink/55">{Math.round(file.size / 1024)} KB</p>
            </div>
            <button className="rounded-full p-2 text-ink/60 hover:bg-mist" onClick={() => removeFile(file.name)} type="button">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
