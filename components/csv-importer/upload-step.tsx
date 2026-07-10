"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileSpreadsheet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface UploadStepProps {
  onFileSelect: (file: File) => void;
}

export function UploadStep({ onFileSelect }: UploadStepProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
    },
    maxFiles: 1,
  });

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="text-center mb-8 max-w-md">
        <h2 className="text-3xl font-bold tracking-tight mb-3 text-foreground">Upload Leads</h2>
        <p className="text-muted-foreground text-sm">
          Drop your raw CSV 
        </p>
      </div>

      <Card
        {...getRootProps()}
        className={cn(
          "w-full max-w-2xl p-12 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center group",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
        )}
      >
        <input {...getInputProps()} />
        <div className="w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
          <UploadCloud className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">
          {isDragActive ? "Drop your CSV here" : "Drag & drop your CSV"}
        </h3>
        <p className="text-muted-foreground text-sm text-center mb-6">
          or click to browse from your computer
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
          <FileSpreadsheet className="w-4 h-4" />
          Supports .csv files only
        </div>
      </Card>
    </div>
  );
}
