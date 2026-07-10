"use client";

import { useEffect, useState, useRef } from "react";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Loader2, Settings } from "lucide-react";
import { CrmRecord, ParseResult } from "@/lib/types";
import { toast } from "sonner";

interface ProcessingStepProps {
  file: File;
  onComplete: (data: ParseResult) => void;
  onError: (error: string) => void;
}

export function ProcessingStep({ file, onComplete, onError }: ProcessingStepProps) {
  const [progress, setProgress] = useState(0);
  const [processedRows, setProcessedRows] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [status, setStatus] = useState("Initializing AI Models...");
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const startProcessing = async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload-stream", {
          method: "POST",
          body: formData,
        });

        if (!response.ok || !response.body) {
          throw new Error("Failed to start processing");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          
          // Keep the last partial chunk in the buffer
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              const eventStr = line.split("\n")[0].substring(7);
              const dataStr = line.split("\n")[1]?.substring(6);

              if (!dataStr) continue;

              const data = JSON.parse(dataStr);

              if (eventStr === "progress") {
                setTotalRows(data.total);
                setProcessedRows(data.processed);
                setProgress(Math.round((data.processed / data.total) * 100));
                setStatus(`Extracting fields... (${data.processed}/${data.total})`);
              } else if (eventStr === "complete") {
                setStatus("Finalizing...");
                setProgress(100);
                setTimeout(() => {
                  onComplete({
                    results: data.results,
                    skippedRecords: data.skippedRecords || [],
                    totalOriginal: data.totalOriginal,
                  });
                }, 1000);
              } else if (eventStr === "error") {
                onError(data.message);
                return;
              }
            }
          }
        }
      } catch (err: any) {
        onError(err.message || "An unexpected error occurred");
      }
    };

    startProcessing();
  }, [file, onComplete, onError]);

  return (
    <div className="flex flex-col items-center justify-center p-12 max-w-xl mx-auto">
      <Card className="w-full p-8 shadow-md border-border bg-card relative overflow-hidden">
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="w-20 h-20 bg-muted/50 rounded-2xl flex items-center justify-center mb-6 shadow-sm relative">
            <Settings className="w-10 h-10 text-primary absolute animate-[spin_3s_linear_infinite]" />
          </div>

          <h3 className="text-2xl font-semibold mb-2 tracking-tight">Processing Leads</h3>
          <p className="text-muted-foreground mb-8">
            Analyzing columns, mapping fields, and standardizing data formats to match GrowEasy CRM.
          </p>

          <div className="w-full space-y-3">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-primary">{status}</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-3 w-full" />
          </div>
        </div>
      </Card>
    </div>
  );
}
