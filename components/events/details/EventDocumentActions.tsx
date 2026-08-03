"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, FileText, ReceiptText } from "lucide-react";
import { calculateOffer } from "@/components/offers/offer-calculations";
import { downloadClientInvoicePdf } from "@/components/offers/pdf/download-client-invoice-pdf";
import { downloadClientProformaPdf } from "@/components/offers/pdf/download-client-proforma-pdf";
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
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";
import {
  getEventDocumentState,
  saveEventDocumentState,
  subscribeEventDocuments,
} from "@/lib/event-document-workflow";
import type { EventDocumentState } from "@/lib/event-document-workflow";
import {
  previewDocumentNumber,
  reserveDocumentNumber,
} from "@/lib/document-numbering";
import { getCompanySettings } from "@/lib/company-settings-store";
import {
  createOffer,
  getOffers,
  getSeedOffers,
  subscribeOffers,
} from "@/lib/offers-store";
import type { CateringEvent } from "@/types/event";
import type { Offer } from "@/types/offer";

const EMPTY_STATE = "{}";
const SERVER_OFFERS = JSON.stringify(getSeedOffers());

export function EventDocumentActions({ event }: { event: CateringEvent }) {
  const router = useRouter();
  const stateJson = useSyncExternalStore(
    subscribeEventDocuments,
    () => JSON.stringify(getEventDocumentState(event.id)),
    () => EMPTY_STATE,
  );
  const documentState = useMemo(
    () => JSON.parse(stateJson) as EventDocumentState,
    [stateJson],
  );
  const offersJson = useSyncExternalStore(
    subscribeOffers,
    () => JSON.stringify(getOffers()),
    () => SERVER_OFFERS,
  );
  const offers = useMemo(
    () => JSON.parse(offersJson) as Offer[],
    [offersJson],
  );
  const linkedOffer = offers.find(
    (offer) =>
      offer.id === documentState.offerId || offer.linkedRecord?.id === event.id,
  );
  const offerAccepted = Boolean(
    linkedOffer &&
      (linkedOffer.status === "Accepted" ||
        ["Čeka avans", "Avans", "Potvrđeno", "Završeno"].includes(
          event.status,
        )),
  );
  const [proformaOpen, setProformaOpen] = useState(false);
  const [description, setDescription] = useState(
    "Avans za uslugu keteringa.",
  );
  const [advanceAmount, setAdvanceAmount] = useState(event.advancePaid);
  const [issueDate, setIssueDate] = useState(todayInputValue);
  const [isGenerating, setIsGenerating] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoiceDescription, setInvoiceDescription] = useState(
    "Ketering usluge prema prihvaćenoj ponudi.",
  );
  const [invoiceIssueDate, setInvoiceIssueDate] = useState(todayInputValue);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const proformaNumber =
    documentState.proforma?.number ??
    previewDocumentNumber("proforma", new Date(`${issueDate}T12:00:00`));
  const invoiceNumber =
    documentState.invoice?.number ??
    previewDocumentNumber(
      "invoice",
      new Date(`${invoiceIssueDate}T12:00:00`),
    );

  function openProformaDialog() {
    if (documentState.proforma) {
      setDescription(documentState.proforma.description);
      setAdvanceAmount(documentState.proforma.advanceAmount);
      setIssueDate(documentState.proforma.issuedAt);
    }
    setProformaOpen(true);
  }

  function generateOffer() {
    const menu = cateringMenus[0];
    const totals = calculateOffer(
      menu,
      dishes,
      event.guestCount,
      [],
      0,
      [],
      0,
    );
    const offer = createOffer({
      type: "Catering",
      client: event.clientName || event.name,
      contactPerson: event.clientName,
      date: event.date,
      location: event.location,
      menuId: menu?.id ?? "",
      guestCount: event.guestCount,
      recipeOverrides: [],
      beverageTotal: 0,
      services: [],
      discount: 0,
      advance: event.advancePaid,
      notes: event.notes,
      totals: {
        ...totals,
        finalAmount: event.totalValue || totals.finalAmount,
      },
    });
    saveEventDocumentState(event.id, {
      ...documentState,
      offerId: offer.id,
    });
    router.push(`/ponude/${offer.id}`);
  }

  async function generateProforma() {
    if (!linkedOffer || !offerAccepted) return;
    setIsGenerating(true);
    try {
      const number =
        documentState.proforma?.number ??
        reserveDocumentNumber(
          "proforma",
          new Date(`${issueDate}T12:00:00`),
        );
      const nextState = {
        ...documentState,
        proforma: {
          number,
          description: description.trim(),
          advanceAmount,
          issuedAt: issueDate,
        },
      };
      saveEventDocumentState(event.id, nextState);
      await downloadClientProformaPdf({
        client: linkedOffer.client,
        eventDate: event.date,
        finalAmount: event.totalValue,
        serviceTotal: linkedOffer.services.reduce(
          (sum, service) => sum + service.quantity * service.unitPrice,
          0,
        ),
        advanceAmount,
        issuedAt: formatInputDate(issueDate),
        documentNumber: number,
        description: description.trim(),
        company: getCompanySettings(),
      });
      setProformaOpen(false);
    } finally {
      setIsGenerating(false);
    }
  }

  function openInvoiceDialog() {
    if (documentState.invoice) {
      setInvoiceDescription(documentState.invoice.description);
      setInvoiceIssueDate(documentState.invoice.issuedAt);
    } else if (documentState.proforma?.description) {
      setInvoiceDescription(documentState.proforma.description);
    }
    setInvoiceOpen(true);
  }

  async function generateInvoice() {
    setIsGeneratingInvoice(true);
    try {
      const invoiceMenu = linkedOffer
        ? cateringMenus.find((menu) => menu.id === linkedOffer.menuId)
        : undefined;
      const offerCalculation = linkedOffer
        ? calculateOffer(
            invoiceMenu,
            dishes,
            linkedOffer.guestCount,
            linkedOffer.recipeOverrides,
            linkedOffer.beverageTotal,
            linkedOffer.services,
            linkedOffer.discount,
          )
        : null;
      const invoiceTotal =
        event.totalValue || offerCalculation?.finalAmount || 0;
      const invoiceAdvance =
        documentState.proforma?.advanceAmount ??
        linkedOffer?.advance ??
        event.advancePaid;
      const invoiceServiceTotal =
        offerCalculation?.serviceTotal ?? 0;
      const number =
        documentState.invoice?.number ??
        reserveDocumentNumber(
          "invoice",
          new Date(`${invoiceIssueDate}T12:00:00`),
        );
      saveEventDocumentState(event.id, {
        ...documentState,
        invoice: {
          number,
          description: invoiceDescription.trim(),
          issuedAt: invoiceIssueDate,
        },
      });
      await downloadClientInvoicePdf({
        client: linkedOffer?.client || event.clientName || event.name,
        clientDetails: {
          companyName: linkedOffer?.client || event.clientName || event.name,
          address: getCompanySettings().address,
          postalCode: getCompanySettings().postalCode,
          city: getCompanySettings().city,
          jib: getCompanySettings().jib,
          contactPerson: getCompanySettings().email,
          phone: getCompanySettings().phone,
        },
        eventDate: event.date,
        finalAmount: invoiceTotal,
        serviceTotal: invoiceServiceTotal,
        advanceAmount: invoiceAdvance,
        issuedAt: formatInputDate(invoiceIssueDate),
        documentNumber: number,
        description: invoiceDescription.trim(),
        company: getCompanySettings(),
      });
      setInvoiceOpen(false);
    } finally {
      setIsGeneratingInvoice(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="h-10 rounded-xl border-slate-200 px-4 shadow-none"
          onClick={() =>
            linkedOffer
              ? router.push(`/ponude/${linkedOffer.id}`)
              : generateOffer()
          }
        >
          <FileText className="size-4" />
          {linkedOffer ? "Otvori ponudu" : "Generiši ponudu"}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-xl border-slate-200 px-4 shadow-none"
          disabled={!offerAccepted}
          onClick={openProformaDialog}
          title={
            offerAccepted
              ? undefined
              : "Predračun je dostupan nakon prihvatanja ponude."
          }
        >
          <ReceiptText className="size-4" />
          {documentState.proforma
            ? "Otvori predračun"
            : "Generiši predračun"}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-xl border-slate-200 px-4 shadow-none"
          onClick={openInvoiceDialog}
        >
          <FileCheck2 className="size-4" />
          {documentState.invoice ? "Otvori fakturu" : "Generiši fakturu"}
        </Button>
      </div>

      <Dialog open={proformaOpen} onOpenChange={setProformaOpen}>
        <DialogContent className="max-w-lg rounded-[22px] p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">Generiši predračun</DialogTitle>
            <DialogDescription>
              Podaci klijenta i događaja preuzeti su iz prihvaćene ponude.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Opis usluge">
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={4}
                className="resize-none rounded-xl px-3 py-3 leading-6"
                placeholder="Unesite opis usluge"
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
                value={proformaNumber}
                readOnly
                className="h-11 rounded-xl bg-slate-50 font-semibold"
              />
            </Field>
          </div>
          <DialogFooter className="-mx-6 -mb-6 px-6">
            <Button
              variant="outline"
              onClick={() => setProformaOpen(false)}
              className="rounded-xl"
            >
              Otkaži
            </Button>
            <Button
              onClick={generateProforma}
              disabled={
                isGenerating ||
                !description.trim() ||
                advanceAmount <= 0 ||
                !issueDate
              }
              className="rounded-xl"
            >
              {isGenerating ? "Generisanje PDF-a..." : "Generiši PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
        <DialogContent className="max-w-lg rounded-[22px] p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">Generiši fakturu</DialogTitle>
            <DialogDescription>
              Finansijski podaci preuzeti su direktno iz događaja.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Opis usluge">
              <Textarea
                value={invoiceDescription}
                onChange={(event) =>
                  setInvoiceDescription(event.target.value)
                }
                rows={4}
                className="resize-none rounded-xl px-3 py-3 leading-6"
              />
            </Field>
            <Field label="Datum izdavanja">
              <Input
                type="date"
                value={invoiceIssueDate}
                onChange={(event) => setInvoiceIssueDate(event.target.value)}
                className="h-11 rounded-xl"
              />
            </Field>
            <Field label="Broj fakture">
              <Input
                value={invoiceNumber}
                readOnly
                className="h-11 rounded-xl bg-slate-50 font-semibold"
              />
            </Field>
          </div>
          <DialogFooter className="-mx-6 -mb-6 px-6">
            <Button
              variant="outline"
              onClick={() => setInvoiceOpen(false)}
              className="rounded-xl"
            >
              Otkaži
            </Button>
            <Button
              onClick={generateInvoice}
              disabled={
                isGeneratingInvoice ||
                !invoiceDescription.trim() ||
                !invoiceIssueDate
              }
              className="rounded-xl"
            >
              {isGeneratingInvoice ? "Generisanje PDF-a..." : "Generiši PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
