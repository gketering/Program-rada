import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatCurrency } from "@/lib/format-currency";
import type { CompanySettings } from "@/types/company";

Font.register({
  family: "Roboto",
  fonts: [
    {
      src: "/api/pdf-font?weight=400&style=normal",
      fontWeight: 400,
      fontStyle: "normal",
    },
    {
      src: "/api/pdf-font?weight=700&style=normal",
      fontWeight: 700,
      fontStyle: "normal",
    },
    {
      src: "/api/pdf-font?weight=400&style=italic",
      fontWeight: 400,
      fontStyle: "italic",
    },
    {
      src: "/api/pdf-font?weight=700&style=italic",
      fontWeight: 700,
      fontStyle: "italic",
    },
  ],
});

export type ClientProformaPdfProps = {
  client: string;
  clientDetails?: {
    companyName?: string;
    address?: string;
    postalCode?: string;
    city?: string;
    jib?: string;
    contactPerson?: string;
    phone?: string;
  };
  eventDate: string;
  finalAmount: number;
  serviceTotal: number;
  advanceAmount: number;
  issuedAt: string;
  dueDate?: string;
  documentNumber: string;
  description: string;
  documentKind?: "proforma" | "invoice";
  company: CompanySettings;
  invoiceItems?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  billingPeriod?: string;
  notes?: string;
  paymentMethod?: string;
  paymentLocation?: string;
  paymentAccount?: string;
  paymentInstructions?: string;
};

export function ClientProformaPdfDocument({
  client,
  clientDetails,
  eventDate,
  finalAmount,
  serviceTotal,
  advanceAmount,
  issuedAt,
  dueDate,
  documentNumber,
  description,
  documentKind = "proforma",
  company,
  invoiceItems,
  billingPeriod,
  notes,
  paymentMethod,
  paymentLocation,
  paymentAccount,
  paymentInstructions,
}: ClientProformaPdfProps) {
  const isInvoice = documentKind === "invoice";
  const amountDue = Math.max(0, finalAmount - advanceAmount);
  const paymentPurpose = `Uplata po fakturi ${documentNumber}`;
  const invoiceTitle = "FAKTURA";
  const issuePlace = "Laktaši";
  const customerName = clientDetails?.companyName ?? client;
  const customerAddress = clientDetails?.address ?? "";
  const customerPostalCode = clientDetails?.postalCode ?? "";
  const customerCity = clientDetails?.city ?? "";
  const customerJib = clientDetails?.jib ?? "";
  const customerContact = clientDetails?.contactPerson ?? "";
  const customerPhone = clientDetails?.phone ?? "";
  const items = (invoiceItems && invoiceItems.length > 0
    ? invoiceItems
    : [
        {
          description,
          quantity: 1,
          unitPrice: finalAmount,
          total: finalAmount,
        },
      ]) as Array<{ description: string; quantity: number; unitPrice: number; total: number }>;
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const totalAmount = Math.max(0, subtotal - advanceAmount);
  const sellerBankName = "NLB Banka Banja Luka";
  const sellerBankAccount = "5621508222483034";

  return (
    <Document
      title="Faktura"
      author={company.companyName}
      subject="Faktura za uslugu keteringa"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <BrandLogo size={116} logoUrl={company.logoUrl} />
          <View style={styles.headerCopy}>
            <Text style={styles.title}>{invoiceTitle}</Text>
            <View style={styles.headerMeta}>
              <Text style={styles.issueLabel}>Broj fakture</Text>
              <Text style={styles.issueDate}>{documentNumber}</Text>
              <Text style={styles.issueLabel}>Datum izdavanja</Text>
              <Text style={styles.issueDate}>{issuedAt}</Text>
            </View>
          </View>
        </View>

        <View style={styles.rule} />

        <View style={styles.clientSection}>
          <View style={styles.partyColumn}>
            <Text style={styles.eyebrow}>KUPAC</Text>
            <Text style={styles.clientName}>{customerName}</Text>
            {customerAddress ? <Text style={styles.clientDetails}>{customerAddress}</Text> : null}
            {(customerPostalCode || customerCity) ? (
              <Text style={styles.clientDetails}>{[customerPostalCode, customerCity].filter(Boolean).join(" ")}</Text>
            ) : null}
            {customerJib ? <Text style={styles.clientDetails}>JIB: {customerJib}</Text> : null}
            {customerContact ? <Text style={styles.clientDetails}>{customerContact}</Text> : null}
            {customerPhone ? <Text style={styles.clientDetails}>{customerPhone}</Text> : null}
          </View>
          <View style={styles.partyColumn}>
            <Text style={styles.eyebrow}>PRODAVAC</Text>
            <Text style={styles.clientName}>Ketering &quot;Gatarić&quot; s.p. Aleksa Gatarić</Text>
            <Text style={styles.clientDetails}>Aerodromska 12</Text>
            <Text style={styles.clientDetails}>78250 Laktaši</Text>
            <Text style={styles.clientDetails}>JIB: 4514271490001</Text>
          </View>
        </View>

        <View style={styles.metadataSection}>
          <View style={styles.metadataBlock}>
            <Text style={styles.metadataLabel}>Datum izdavanja</Text>
            <Text style={styles.metadataValue}>{issuedAt}</Text>
          </View>
          <View style={styles.metadataBlock}>
            <Text style={styles.metadataLabel}>Datum dospijeća</Text>
            <Text style={styles.metadataValue}>{dueDate ?? issuedAt}</Text>
          </View>
          <View style={styles.metadataBlock}>
            <Text style={styles.metadataLabel}>Mjesto izdavanja</Text>
            <Text style={styles.metadataValue}>{issuePlace}</Text>
          </View>
        </View>

        <View style={styles.descriptionSection}>
          <Text style={styles.eyebrow}>OPIS</Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        <View style={styles.financialSection}>
          <Text style={styles.sectionTitle}>FINANSIJSKI PREGLED</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderSerial}>RB</Text>
              <Text style={styles.tableHeaderDescription}>Opis</Text>
              <Text style={styles.tableHeaderQty}>JM</Text>
              <Text style={styles.tableHeaderUnit}>Količina</Text>
              <Text style={styles.tableHeaderVat}>PDV (%)</Text>
              <Text style={styles.tableHeaderAmount}>Cijena bez PDV-a</Text>
              <Text style={styles.tableHeaderAmount}>Ukupna cijena</Text>
            </View>
            {items.map((item, index) => (
              <View key={`${item.description}-${index}`} style={styles.tableRow}>
                <Text style={styles.rowSerial}>{index + 1}</Text>
                <Text style={styles.rowLabel}>{item.description}</Text>
                <Text style={styles.rowQty}>kom</Text>
                <Text style={styles.rowUnit}>{item.quantity}</Text>
                <Text style={styles.rowVat}>0 %</Text>
                <Text style={styles.rowUnit}>{formatCurrency(item.unitPrice)}</Text>
                <Text style={styles.rowValue}>{formatCurrency(item.total)}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>UKUPNO</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.paymentBlock}>
          <Text style={styles.paymentTitle}>PODACI ZA UPLATU</Text>
          <PaymentRow label="Naziv banke" value={sellerBankName} />
          <PaymentRow label="Broj računa" value={sellerBankAccount} />
        </View>

        <View style={styles.note}>
          <Text style={styles.noteLabel}>NAPOMENA</Text>
          <Text style={styles.noteText}>
            {notes ?? (isInvoice
              ? "Molimo da uplatu izvršite prema navedenim podacima."
              : "Rezervacija termina postaje potvrđena nakon evidentirane uplate avansa.")}
          </Text>
        </View>

        <View style={styles.signatureSection}>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Fakturisao</Text>
            <View style={styles.signatureLine} />
          </View>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Fakturu primio</Text>
            <View style={styles.signatureLine} />
          </View>
        </View>
      </Page>
    </Document>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function BrandLogo({ size, logoUrl }: { size: number; logoUrl: string }) {
  return (
    // React PDF Image is not a DOM image and does not support the HTML alt prop.
    // eslint-disable-next-line jsx-a11y/alt-text
    <Image
      src={logoUrl}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}

function FinancialRow({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.tableRow}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{formatCurrency(value)}</Text>
    </View>
  );
}

function PaymentRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.paymentRow}>
      <Text style={styles.paymentLabel}>{label}</Text>
      <Text style={styles.paymentValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingHorizontal: 40,
    paddingBottom: 102,
    backgroundColor: "#FFFFFF",
    color: "#111111",
    fontFamily: "Roboto",
    fontSize: 9,
    lineHeight: 1.35,
  },
  header: {
    minHeight: 92,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
    marginBottom: 12,
  },
  headerCopy: {
    width: 280,
    flexDirection: "column",
    alignItems: "flex-end",
    marginLeft: 18,
  },
  title: {
    width: "100%",
    fontSize: 24,
    fontWeight: 700,
    lineHeight: 1.05,
    letterSpacing: 0.8,
    textAlign: "right",
  },
  headerMeta: {
    marginTop: 8,
    paddingTop: 6,
    alignItems: "flex-end",
  },
  issueLabel: {
    color: "#777777",
    fontSize: 6.2,
    fontWeight: 700,
    letterSpacing: 0.8,
  },
  issueDate: {
    marginTop: 2,
    fontSize: 8.6,
    fontWeight: 400,
  },
  rule: { height: 0.6, backgroundColor: "#777777", marginBottom: 2 },
  clientSection: {
    paddingTop: 16,
    paddingHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 18,
    alignItems: "flex-start",
  },
  partyColumn: {
    flexGrow: 1,
    minWidth: 0,
    paddingTop: 4,
  },
  eyebrow: {
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1.4,
  },
  clientName: { marginTop: 5, fontSize: 12.5, fontWeight: 700, lineHeight: 1.25 },
  clientDetails: { marginTop: 2.5, color: "#333333", fontSize: 8.8, lineHeight: 1.3 },
  metadataSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 14,
    paddingHorizontal: 8,
    gap: 10,
  },
  metadataBlock: {
    flexGrow: 1,
    minWidth: 0,
    paddingTop: 4,
    paddingBottom: 2,
  },
  metadataLabel: {
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1,
  },
  metadataValue: {
    marginTop: 4,
    fontSize: 9,
    fontWeight: 700,
    color: "#1A1A1A",
  },
  descriptionSection: { paddingTop: 14, paddingHorizontal: 8 },
  description: { marginTop: 4, color: "#333333", fontSize: 9.2, lineHeight: 1.35 },
  financialSection: { paddingTop: 16, paddingHorizontal: 8 },
  sectionTitle: { fontSize: 10, fontWeight: 700, letterSpacing: 0.6 },
  table: {
    marginTop: 10,
    borderTopWidth: 0.6,
    borderTopColor: "#555555",
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottomWidth: 0.4,
    borderBottomColor: "#CFCFCF",
  },
  tableHeaderSerial: {
    width: 26,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
    textAlign: "left",
  },
  tableHeaderDescription: {
    flexGrow: 1,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
  },
  tableHeaderQty: {
    width: 44,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
    textAlign: "right",
  },
  tableHeaderUnit: {
    width: 70,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
    textAlign: "right",
  },
  tableHeaderVat: {
    width: 56,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
    textAlign: "right",
  },
  tableHeaderAmount: {
    width: 96,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.8,
    textAlign: "right",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 4.5,
    paddingHorizontal: 8,
    borderBottomWidth: 0.4,
    borderBottomColor: "#D9D9D9",
  },
  rowSerial: { width: 26, fontSize: 9, textAlign: "left" },
  rowLabel: { flexGrow: 1, color: "#333333", fontSize: 9 },
  rowQty: { width: 44, fontSize: 9, textAlign: "right" },
  rowUnit: { width: 70, fontSize: 9, textAlign: "right" },
  rowVat: { width: 56, fontSize: 9, textAlign: "right" },
  rowValue: { width: 96, fontSize: 9, textAlign: "right" },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: "#F1F1F1",
  },
  totalLabel: {
    flexGrow: 1,
    fontSize: 9.5,
    fontWeight: 700,
    letterSpacing: 0.4,
  },
  totalValue: {
    width: 120,
    fontSize: 12,
    fontWeight: 700,
    textAlign: "right",
  },
  paymentBlock: {
    marginTop: 14,
    marginHorizontal: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 0.6,
    borderColor: "#D0D0D0",
    backgroundColor: "#FAFAFA",
  },
  paymentTitle: {
    marginBottom: 6,
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 0.6,
  },
  paymentRow: { flexDirection: "row", paddingVertical: 3.3 },
  paymentLabel: { width: 105, color: "#6A6A6A", fontSize: 8 },
  paymentValue: { flexGrow: 1, fontSize: 8.5, fontWeight: 700 },
  note: {
    marginTop: 12,
    marginHorizontal: 8,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  noteLabel: {
    width: 76,
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1,
  },
  noteText: { flexGrow: 1, color: "#3E3E3E", fontSize: 8.5 },
  signatureSection: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 18,
    marginHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signatureBlock: {
    width: 220,
  },
  signatureLabel: {
    color: "#777777",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1,
  },
  signatureLine: {
    marginTop: 28,
    borderTopWidth: 0.6,
    borderTopColor: "#1A1A1A",
  },
  footer: {
    display: "none",
  },
});
