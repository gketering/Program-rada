import { createElement } from "react";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { AdvanceInvoicePdfProps } from "./AdvanceInvoicePdf";

export async function downloadAdvanceInvoicePdf(props: AdvanceInvoicePdfProps) {
  const [{ pdf }, { AdvanceInvoicePdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./AdvanceInvoicePdf"),
  ]);

  const document = createElement(
    AdvanceInvoicePdfDocument,
    props,
  ) as unknown as ReactElement<DocumentProps>;

  const blob = await pdf(document).toBlob();
  if (!blob.size) throw new Error("PDF renderer je vratio praznu datoteku.");

  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = `Predracun-${props.number}.pdf`;
  window.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
