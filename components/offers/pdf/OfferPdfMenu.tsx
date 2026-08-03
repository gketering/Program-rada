"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { downloadClientOfferPdf } from "./download-client-offer-pdf";
import { calculateStoredOffer } from "../offer-calculations";
import { Button } from "@/components/ui/button";
import { getCompanySettings } from "@/lib/company-settings-store";
import type { CateringMenu, Dish } from "@/types/menu";
import type { Offer } from "@/types/offer";

type OfferPdfSummary = {
  foodTotal: number;
  beverageTotal: number;
  serviceTotal: number;
  subtotal: number;
  discount: number;
  total: number;
  advance: number;
  remaining: number;
};

export function OfferPdfMenu({
  offer,
  menus,
  recipes,
  summary,
}: {
  offer: Offer;
  menus: CateringMenu[];
  recipes: Dish[];
  summary?: OfferPdfSummary;
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const menu = menus.find((item) => item.id === offer.menuId);
  const calculation = calculateStoredOffer(offer, menus, recipes);

  async function exportClientPdf() {
    setExportError("");
    setIsExporting(true);
    try {
      await downloadClientOfferPdf({
        offer,
        menu,
        recipes,
        showMenuContent: true,
        serviceTotal: calculation.serviceTotal,
        summary,
        company: getCompanySettings(),
      });
    } catch (error) {
      if (process.env.NODE_ENV === "development") console.error("Neuspješno generisanje klijentskog PDF-a.", error);
      setExportError("PDF nije moguće generisati. Pokušajte ponovo.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        className="h-11 rounded-xl border-slate-200 bg-white px-4 shadow-none"
        onClick={exportClientPdf}
        disabled={isExporting}
      >
        <Download className="size-4" />
        {isExporting ? "Izvoz PDF-a..." : "Izvezi PDF"}
      </Button>
      {exportError && <div role="alert" className="fixed bottom-6 right-6 z-50 rounded-2xl bg-rose-700 px-5 py-4 text-sm font-medium text-white shadow-lg">{exportError}</div>}
    </>
  );
}
