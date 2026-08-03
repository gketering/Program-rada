import { createElement } from "react";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { ClientProformaPdfProps } from "./ClientProformaPdf";

export async function downloadClientInvoicePdf(
  props: Omit<ClientProformaPdfProps, "documentKind">,
) {
  const [{ pdf }, { ClientProformaPdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./ClientProformaPdf"),
  ]);
  const document = createElement(ClientProformaPdfDocument, {
    ...props,
    documentKind: "invoice",
  }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(document).toBlob();
  if (!blob.size) throw new Error("PDF renderer je vratio praznu datoteku.");

  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = "Faktura-Gataric-Ketering.pdf";
  window.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
