"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { AlertCircle, ArrowLeft, Database } from "lucide-react";

interface PreviewStepProps {
  file: File;
  onCancel: () => void;
  onConfirm: () => void;
}

export function PreviewStep({ file, onCancel, onConfirm }: PreviewStepProps) {
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [totalRows, setTotalRows] = useState(0);

  useEffect(() => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      preview: 5, // Just get first 5 rows for preview
      complete: (results) => {
        if (results.meta.fields) {
          setHeaders(results.meta.fields);
        }
        setPreviewData(results.data);
      },
    });

    // Also get the total count without loading everything into memory, or we can just read everything if it's small.
    // For large files, we'll just count
    let count = 0;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      step: function() {
        count++;
      },
      complete: function() {
        setTotalRows(count);
      }
    });
  }, [file]);

  return (
    <div className="flex flex-col space-y-6 w-full max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Preview Data</h2>
          <p className="text-muted-foreground">
            Found {totalRows} rows in <span className="font-medium text-foreground">{file.name}</span>
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={onCancel}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button onClick={onConfirm}>
            <Database className="w-4 h-4 mr-2" />
            Import Data
          </Button>
        </div>
      </div>

      <div className="border rounded-md shadow-sm overflow-hidden bg-card">
        <ScrollArea className="w-full whitespace-nowrap">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                {headers.map((h, i) => (
                  <TableHead key={i} className="font-semibold text-foreground whitespace-nowrap min-w-[150px]">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewData.map((row, i) => (
                <TableRow key={i} className="hover:bg-muted/30">
                  {headers.map((h, j) => (
                    <TableCell key={j} className="truncate max-w-[200px]" title={row[h]}>
                      {row[h] || <span className="text-muted-foreground/50 italic">empty</span>}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div className="text-sm text-center text-muted-foreground">
        Showing preview of the first 5 rows. All {totalRows} rows will be processed.
      </div>
    </div>
  );
}
