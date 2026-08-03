"use client";

import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { downloadClientProformaPdf } from "./download-client-proforma-pdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  previewDocumentNumber,
  reserveDocumentNumber,
} from "@/lib/document-numbering";
import { getCompanySettings } from "@/lib/company-settings-store";
import type { Offer } from "@/types/offer";

export function ProformaPdfButton({
  offer,
  finalAmount,
  serviceTotal,
}: {
  offer: Offer;
  finalAmount: number;
  serviceTotal: number;
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [description, setDescription] = useState(
    "Avans za uslugu keteringa.",
  );
  const [advanceAmount, setAdvanceAmount] = useState(offer.advance);
  const [issueDate, setIssueDate] = useState(todayInputValue);
  const documentNumber = previewDocumentNumber(
    "proforma",
    new Date(`${issueDate}T12:00:00`),
  );

  async function exportProforma() {
    setExportError("");
    setIsExporting(true);
    try {
      await downloadClientProformaPdf({
        client: offer.client,
        eventDate: offer.date,
        finalAmount,
        serviceTotal,
        advanceAmount,
        issuedAt: formatInputDate(issueDate),
        documentNumber: reserveDocumentNumber(
          "proforma",
          new Date(`${issueDate}T12:00:00`),
        ),
        description: description.trim(),
        company: getCompanySettings(),
      });
      setDialogOpen(false);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Neuspješno generisanje predračuna.", error);
      }
      setExportError("Predračun nije moguće generisati. Pokušajte ponovo.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        className="h-11 rounded-xl border-slate-200 bg-white px-4 shadow-none"
        onClick={() => setDialogOpen(true)}
        disabled={isExporting}
      >
        <ReceiptText className="size-4" />
        Generiši predračun
      </Button>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg rounded-[22px] p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">Generiši predračun</DialogTitle>
            <DialogDescription>
              Provjerite podatke prije generisanja klijentskog PDF-a.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Opis usluge">
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={4}
                className="resize-none rounded-xl px-3 py-3 leading-6"
              />
            </Field>
            <Field label="Iznos avansa">
              <CurrencyInput
                value={advanceAmount}
                onValueChange={setAdvanceAmount}
                className="h-11 rounded-xl"
              />
            </Field>
            <Field label="Datum izdavanja">
              <Input
                type="date"
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
                className="h-11 rounded-xl"
              />
            </Field>
            <Field label="Broj predračuna">
              <Input
                value={documentNumber}
                readOnly
                className="h-11 rounded-xl bg-slate-50 font-semibold"
              />
            </Field>
          </div>
          <DialogFooter className="-mx-6 -mb-6 px-6">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="rounded-xl"
            >
              Otkaži
            </Button>
            <Button
              onClick={exportProforma}
              disabled={
                isExporting ||
                !description.trim() ||
                advanceAmount <= 0 ||
                !issueDate
              }
              className="rounded-xl"
            >
              {isExporting ? "Generisanje PDF-a..." : "Generiši PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {exportError ? (
        <div
          role="alert"
          className="fixed bottom-6 right-6 z-50 rounded-2xl bg-rose-700 px-5 py-4 text-sm font-medium text-white shadow-lg"
        >
          {exportError}
        </div>
      ) : null}
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function todayInputValue() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatInputDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}
