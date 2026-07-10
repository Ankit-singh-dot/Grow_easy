"use client";

import { useState } from "react";
import { ParseResult, CrmRecord } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, RotateCcw, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ResultsStepProps {
  data: ParseResult;
  onReset: () => void;
}

const statusColors: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  DID_NOT_CONNECT: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  BAD_LEAD: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  SALE_DONE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export function ResultsStep({ data, onReset }: ResultsStepProps) {
  const { results, skippedRecords = [], totalOriginal } = data;
  const skippedCount = totalOriginal - results.length;

  const downloadJson = () => {
    const json = JSON.stringify(results, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "groweasy-crm-import.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col space-y-8 w-full max-w-6xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Import Complete!</h2>
          <p className="text-muted-foreground mt-1">
            Your data has been intelligently mapped to GrowEasy CRM fields.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={onReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Import Another
          </Button>
          <Button onClick={downloadJson} className="bg-green-600 hover:bg-green-700 text-white">
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 flex flex-col justify-center space-y-2">
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 opacity-70" />
            Total Processed
          </p>
          <h3 className="text-3xl font-bold">{totalOriginal}</h3>
        </Card>
        
        <Card className="p-6 flex flex-col justify-center space-y-2">
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            Successfully Imported
          </p>
          <h3 className="text-3xl font-bold">{results.length}</h3>
        </Card>

        <Card className="p-6 flex flex-col justify-center space-y-2">
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <XCircle className="w-4 h-4 text-destructive" />
            Skipped (Missing Contact Info)
          </p>
          <h3 className="text-3xl font-bold">{skippedCount}</h3>
        </Card>
      </div>

      <Tabs defaultValue="imported" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="imported">Imported Records ({results.length})</TabsTrigger>
          <TabsTrigger value="skipped">Skipped Records ({skippedCount})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="imported">
          <div className="border rounded-xl shadow-sm overflow-hidden bg-card">
            <ScrollArea className="w-full whitespace-nowrap h-[500px]">
              <Table>
                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="w-[200px]">Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Data Source</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="w-[300px]">Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                        No valid records found to display.
                      </TableCell>
                    </TableRow>
                  ) : (
                    results.map((row, i) => (
                      <TableRow key={i} className="hover:bg-muted/30">
                        <TableCell className="font-medium">{row.name || "-"}</TableCell>
                        <TableCell>{row.email || "-"}</TableCell>
                        <TableCell>
                          {row.country_code ? `${row.country_code} ` : ""}
                          {row.mobile_without_country_code || "-"}
                        </TableCell>
                        <TableCell>
                          {row.crm_status ? (
                            <Badge variant="outline" className={statusColors[row.crm_status] || ""}>
                              {row.crm_status.replace(/_/g, " ")}
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>{row.company || "-"}</TableCell>
                        <TableCell>
                          {[row.city, row.state, row.country].filter(Boolean).join(", ") || "-"}
                        </TableCell>
                        <TableCell>
                          {row.data_source ? (
                            <Badge variant="secondary">{row.data_source.replace(/_/g, " ")}</Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>{row.created_at ? new Date(row.created_at).toLocaleDateString() : "-"}</TableCell>
                        <TableCell className="truncate max-w-[300px]" title={row.crm_note}>
                          {row.crm_note || "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
              <ScrollBar orientation="vertical" />
            </ScrollArea>
          </div>
        </TabsContent>

        <TabsContent value="skipped">
          <div className="border rounded-xl shadow-sm overflow-hidden bg-card">
            <ScrollArea className="w-full whitespace-nowrap h-[500px]">
              <Table>
                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead>Raw Row Data (JSON)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {skippedRecords.length === 0 ? (
                    <TableRow>
                      <TableCell className="text-center py-12 text-muted-foreground">
                        No skipped records. All leads were successfully imported!
                      </TableCell>
                    </TableRow>
                  ) : (
                    skippedRecords.map((row, i) => (
                      <TableRow key={i} className="hover:bg-muted/30">
                        <TableCell>
                          <pre className="text-xs max-w-full overflow-hidden text-ellipsis bg-muted/30 p-2 rounded">
                            {JSON.stringify(row, null, 2)}
                          </pre>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
              <ScrollBar orientation="vertical" />
            </ScrollArea>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
