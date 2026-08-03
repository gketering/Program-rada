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
    { src: "/api/pdf-font?weight=400&style=normal", fontWeight: 400, fontStyle: "normal" },
    { src: "/api/pdf-font?weight=700&style=normal", fontWeight: 700, fontStyle: "normal" },
  ],
});

export type AdvanceInvoicePdfProps = {
  number: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  eventName: string;
  offerNumber: string;
  totalAmount: number;
  advanceAmount: number;
  remainingAmount: number;
  notes: string;
  items: Array<{
    name: string;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
  }>;
  company: CompanySettings;
};

export function AdvanceInvoicePdfDocument({
  number,
  issueDate,
  dueDate,
  clientName,
  eventName,
  offerNumber,
  totalAmount,
  advanceAmount,
  remainingAmount,
  notes,
  items,
  company,
}: AdvanceInvoicePdfProps) {
  return (
    <Document title="Predračun" author={company.companyName} subject="Predračun za avansno plaćanje">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <BrandLogo logoUrl={company.logoUrl} />
          <View style={styles.headerRight}>
            <Text style={styles.title}>PREDRAČUN</Text>
            <Text style={styles.meta}>Broj: {number}</Text>
            <Text style={styles.meta}>Datum: {issueDate}</Text>
            <Text style={styles.meta}>Dospijeće: {dueDate}</Text>
          </View>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>KUPAC</Text>
          <Text style={styles.text}>{clientName}</Text>
          <Text style={styles.text}>Događaj: {eventName}</Text>
          <Text style={styles.text}>Ponuda: {offerNumber}</Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>STAVKE PONUDE</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.col, styles.colWide]}>Opis</Text>
            <Text style={styles.col}>Količina</Text>
            <Text style={styles.col}>Jedinica</Text>
            <Text style={styles.col}>Jed. cijena</Text>
            <Text style={styles.col}>Ukupno</Text>
          </View>
          {items.map((item, index) => (
            <View key={`${item.name}-${index}`} style={styles.tableRow}>
              <Text style={[styles.col, styles.colWide]}>{item.name}{item.description ? ` - ${item.description}` : ""}</Text>
              <Text style={styles.col}>{item.quantity}</Text>
              <Text style={styles.col}>{item.unit}</Text>
              <Text style={styles.col}>{formatCurrency(item.unitPrice)}</Text>
              <Text style={styles.col}>{formatCurrency(item.total)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summary}>
          <Row label="Ukupan iznos ponude" value={formatCurrency(totalAmount)} />
          <Row label="Iznos avansa za uplatu" value={formatCurrency(advanceAmount)} />
          <Row label="Preostali iznos" value={formatCurrency(remainingAmount)} />
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>NAPOMENE</Text>
          <Text style={styles.text}>{notes || "Bez dodatnih napomena."}</Text>
        </View>
      </Page>
    </Document>
  );
}

function BrandLogo({ logoUrl }: { logoUrl: string }) {
  return <Image src={logoUrl} style={{ width: 96, height: 96, objectFit: "contain" }} />;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontFamily: "Roboto",
    color: "#111111",
    fontSize: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1 solid #D5D5D5",
    paddingBottom: 12,
    marginBottom: 16,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 6,
  },
  meta: {
    fontSize: 10,
    marginTop: 2,
  },
  block: {
    marginTop: 10,
  },
  blockTitle: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 6,
  },
  text: {
    fontSize: 10,
    marginTop: 2,
  },
  tableHeader: {
    flexDirection: "row",
    borderTop: "1 solid #D5D5D5",
    borderBottom: "1 solid #D5D5D5",
    paddingVertical: 6,
    marginTop: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1 solid #EFEFEF",
    paddingVertical: 5,
  },
  col: {
    width: "16%",
    fontSize: 9,
  },
  colWide: {
    width: "36%",
  },
  summary: {
    marginTop: 14,
    borderTop: "1 solid #D5D5D5",
    paddingTop: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  rowLabel: {
    fontSize: 10,
  },
  rowValue: {
    fontSize: 10,
    fontWeight: 700,
  },
});
