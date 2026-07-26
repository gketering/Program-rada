import { createElement } from "react";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { ClientOfferPdfProps } from "./ClientOfferPdf";

export async function downloadClientOfferPdf(props: ClientOfferPdfProps) {
  const [{ pdf }, { ClientOfferPdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./ClientOfferPdf"),
  ]);
  const document = createElement(ClientOfferPdfDocument, props) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(document).toBlob();
  if (!blob.size) throw new Error("PDF renderer je vratio praznu datoteku.");

  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = "Ponuda-za-ketering.pdf";
  window.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
