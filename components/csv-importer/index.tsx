"use client";

import { useState } from "react";
import { UploadStep } from "./upload-step";
import { PreviewStep } from "./preview-step";
import { ProcessingStep } from "./processing-step";
import { ResultsStep } from "./results-step";
import { ParseResult } from "@/lib/types";

type Step = "UPLOAD" | "PREVIEW" | "PROCESSING" | "RESULTS";

export default function CsvImporter() {
  const [step, setStep] = useState<Step>("UPLOAD");
  const [file, setFile] = useState<File | null>(null);
  const [results, setResults] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setStep("PREVIEW");
  };

  const handleConfirm = () => {
    setStep("PROCESSING");
  };

  const handleComplete = (data: ParseResult) => {
    setResults(data);
    setStep("RESULTS");
  };

  const handleError = (errMsg: string) => {
    setError(errMsg);
    setStep("UPLOAD");
  };

  const handleReset = () => {
    setFile(null);
    setResults(null);
    setError(null);
    setStep("UPLOAD");
  };

  return (
    <div className="w-full h-full flex flex-col pt-12 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {error && (
        <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-8 border border-destructive/20 shadow-sm flex justify-between items-center">
          <p className="text-sm font-medium">{error}</p>
          <button onClick={() => setError(null)} className="text-destructive hover:underline text-sm font-medium">Dismiss</button>
        </div>
      )}

      {step === "UPLOAD" && <UploadStep onFileSelect={handleFileSelect} />}
      
      {step === "PREVIEW" && file && (
        <PreviewStep 
          file={file} 
          onCancel={handleReset} 
          onConfirm={handleConfirm} 
        />
      )}
      
      {step === "PROCESSING" && file && (
        <ProcessingStep 
          file={file} 
          onComplete={handleComplete} 
          onError={handleError} 
        />
      )}
      
      {step === "RESULTS" && results && (
        <ResultsStep 
          data={results} 
          onReset={handleReset} 
        />
      )}
    </div>
  );
}
