"use client";

import { useId } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PrintItem = {
  id: string;
  label: string;
  detail?: string;
  prefix?: string;
  checked?: boolean;
};

export type PrintSection = {
  title?: string;
  items: PrintItem[];
};

export type PrintDocumentData = {
  title: string;
  date: string;
  subtitle?: string;
  sections: PrintSection[];
  notesTitle?: string;
  notesLines?: number;
};

export function printDocumentById(printId: string) {
  const target = window.document.getElementById(printId);
  if (!target) return;

  const cleanup = () => {
    target.classList.remove("print-document-active");
    window.document.body.classList.remove("print-mode");
    window.removeEventListener("afterprint", cleanup);
  };

  target.classList.add("print-document-active");
  window.document.body.classList.add("print-mode");
  window.addEventListener("afterprint", cleanup);
  window.print();
}

export function PrintDocumentContainer({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return <article id={id} className="print-document" aria-hidden="true">{children}</article>;
}

export function PrintAction({
  document,
  label = "Štampaj",
  className,
}: {
  document: PrintDocumentData;
  label?: string;
  className?: string;
}) {
  const reactId = useId();
  const printId = `print-${reactId.replaceAll(":", "")}`;

  function print() {
    printDocumentById(printId);
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={print}
        className={cn(
          "h-9 rounded-lg border-slate-200 px-4 shadow-none",
          className,
        )}
      >
        <Printer className="size-4" />
        {label}
      </Button>
      <PrintDocument id={printId} data={document} />
    </>
  );
}

function PrintDocument({
  id,
  data,
}: {
  id: string;
  data: PrintDocumentData;
}) {
  const notesLines = data.notesLines ?? 5;

  return (
    <article id={id} className="print-document" aria-hidden="true">
      <header className="print-header">
        <div>
          <p className="print-brand">GATARIĆ OS · KUHINJSKE OPERACIJE</p>
          <h1>{data.title}</h1>
          {data.subtitle && <p className="print-subtitle">{data.subtitle}</p>}
        </div>
        <div className="print-date">
          <span>DATUM</span>
          <strong>{data.date}</strong>
        </div>
      </header>

      <main className="print-content">
        {data.sections.map((section, sectionIndex) => (
          <section
            key={`${section.title ?? "section"}-${sectionIndex}`}
            className="print-section"
          >
            {section.title && <h2>{section.title}</h2>}
            <div className="print-items">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "print-item",
                    !item.prefix && "print-item-no-prefix",
                  )}
                >
                  <span
                    className={cn(
                      "print-checkbox",
                      item.checked && "print-checkbox-checked",
                    )}
                  >
                    {item.checked ? "✓" : ""}
                  </span>
                  {item.prefix && (
                    <strong className="print-prefix">{item.prefix}</strong>
                  )}
                  <div className="print-item-copy">
                    <strong>{item.label}</strong>
                    {item.detail && <span>{item.detail}</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      <section className="print-notes">
        <h2>{data.notesTitle ?? "Napomene"}</h2>
        {Array.from({ length: notesLines }, (_, index) => (
          <div key={index} className="print-note-line" />
        ))}
      </section>

      <footer className="print-footer">
        <span>Odgovorna osoba: ______________________________</span>
        <span>Potpis: ____________________</span>
      </footer>
    </article>
  );
}
