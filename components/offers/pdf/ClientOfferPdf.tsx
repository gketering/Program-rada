import {
  Circle,
  Document,
  Font,
  Image,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import { offerServiceLabels } from "../offer-labels";
import { formatCurrency } from "@/lib/format-currency";
import type { CompanySettings } from "@/types/company";
import type { Offer } from "@/types/offer";

const pdfBaseUrl = typeof window === "undefined"
  ? (process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://127.0.0.1:3000")
  : "";

function withPdfBaseUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  if (!path.startsWith("/")) {
    return path;
  }

  return `${pdfBaseUrl}${path}`;
}

Font.register({
  family: "Roboto",
  fonts: [
    {
      src: withPdfBaseUrl("/api/pdf-font?weight=400&style=normal"),
      fontWeight: 400,
      fontStyle: "normal",
    },
    {
      src: withPdfBaseUrl("/api/pdf-font?weight=700&style=normal"),
      fontWeight: 700,
      fontStyle: "normal",
    },
    {
      src: withPdfBaseUrl("/api/pdf-font?weight=400&style=italic"),
      fontWeight: 400,
      fontStyle: "italic",
    },
    {
      src: withPdfBaseUrl("/api/pdf-font?weight=700&style=italic"),
      fontWeight: 700,
      fontStyle: "italic",
    },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

export type ClientOfferPdfProps = {
  offer: Offer;
  serviceTotal: number;
  summary?: {
    foodTotal: number;
    beverageTotal: number;
    serviceTotal: number;
    subtotal: number;
    discount: number;
    total: number;
    advance: number;
    remaining: number;
  };
  company: CompanySettings;
};

export function ClientOfferPdfDocument({
  offer,
  serviceTotal,
  summary,
  company,
}: ClientOfferPdfProps) {
  const selectedMenus = offer.selectedMenusSnapshot ?? [];
  const selectedRecipes = selectedMenus.flatMap((menu) =>
    menu.recipes
      .slice()
      .sort((left, right) => left.displayOrder - right.displayOrder)
      .map((recipe) => recipe.name),
  );
  const calculatedFoodTotal = selectedMenus.reduce((sum, menu) => sum + menu.total, 0);
  const calculatedFinalAmount = Math.max(
    0,
    calculatedFoodTotal + offer.beverageTotal + serviceTotal - offer.discount,
  );
  const foodTotal = summary?.foodTotal ?? calculatedFoodTotal;
  const drinksTotal = summary?.beverageTotal ?? offer.beverageTotal;
  const servicesTotal = summary?.serviceTotal ?? serviceTotal;
  const finalAmount = summary?.total ?? calculatedFinalAmount;
  const advanceAmount = summary?.advance ?? offer.advance;
  const remaining = summary?.remaining ?? Math.max(0, finalAmount - advanceAmount);
  const services = offer.services.map(
    (service) => service.description || offerServiceLabels[service.type],
  );

  return (
    <Document
      title="Ponuda za ketering"
      author={company.companyName}
      subject="Ponuda za ketering"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.hero}>
          <BrandLogo size={130} logoUrl={company.logoUrl} />
          <View style={styles.heroCopy}>
            <Text style={styles.title}>PONUDA ZA KETERING</Text>
            <Text style={styles.salutation}>Poštovani,</Text>
            <Text style={styles.introduction}>
              Hvala Vam na ukazanom povjerenju.{"\n"}
              U nastavku se nalazi ponuda za Vaš događaj.
            </Text>
          </View>
        </View>

        <View style={styles.rule} />

        <View style={styles.menuDrink}>
          <View style={styles.menuColumn}>
            <SectionHeading icon="menu" title="MENI" />
            <View style={styles.sectionBody}>
              {selectedMenus.length > 0 ? (
                <View>
                  {selectedMenus.map((menu) => (
                    <View key={menu.menuId} style={styles.menuSnapshotBlock}>
                      <Text style={styles.lead}>{menu.menuName}</Text>
                      <Text style={styles.menuMeta}>
                        {menu.guestCount} osoba x {formatCurrency(menu.pricePerGuest)} = {formatCurrency(menu.total)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.lead}>Meni nije izabran</Text>
              )}
              {selectedRecipes.length > 0 ? (
                <BulletList items={selectedRecipes} />
              ) : null}
            </View>
          </View>
          <View style={styles.verticalRule} />
          <View style={styles.drinkColumn}>
            <SectionHeading icon="drink" title="PIĆE" />
            <View style={styles.sectionBody}>
              <Text style={styles.lead}>
                {drinksTotal > 0 ? "Piće uključeno" : "Piće nije uključeno"}
              </Text>
              {drinksTotal > 0 ? (
                <BulletList
                  items={[
                    "Bezalkoholna pića",
                    "Pivo",
                    "Vino (crveno i bijelo)",
                    "Žestoka pića",
                  ]}
                />
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.rule} />

        <View style={styles.servicesSection}>
          <SectionHeading icon="service" title="USLUGE" />
          {services.length > 0 ? (
            <View style={styles.serviceGrid}>
              {services.map((service) => (
                <View key={service} style={styles.serviceItem}>
                  <CheckIcon />
                  <Text style={styles.serviceText}>{service}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.empty}>Nema dodatnih usluga.</Text>
          )}
        </View>

        <View style={styles.rule} />

        <View style={styles.financeNotes}>
          <View style={styles.financeColumn}>
            <SectionHeading icon="finance" title="FINANSIJSKI PREGLED" />
            <View style={styles.financeTable}>
              <FinanceRow label="Hrana" value={foodTotal} />
              <FinanceRow label="Piće" value={drinksTotal} />
              <FinanceRow label="Dodatne usluge" value={servicesTotal} />
              <FinanceRow label="UKUPNO" value={finalAmount} emphasized />
              <FinanceRow label="Avans" value={advanceAmount} />
              <FinanceRow
                label="PREOSTALO ZA UPLATU"
                value={remaining}
                emphasized
                last
              />
            </View>
          </View>
          <View style={styles.verticalRuleBottom} />
          <View style={styles.notesColumn}>
            <SectionHeading icon="notes" title="NAPOMENE" />
            <View style={styles.notes}>
              <BulletList
                items={
                  offer.notes
                    ? offer.notes
                        .split(/\r?\n/)
                        .map((note) => note.trim())
                        .filter(Boolean)
                    : ["Nema dodatnih napomena."]
                }
              />
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <View style={styles.rule} />
          <View style={styles.footerContent}>
            <BrandLogo size={84} logoUrl={company.logoUrl} />
            <View style={styles.footerDivider} />
            <View style={styles.contact}>
              {company.website ? <ContactRow icon="web" text={company.website} /> : null}
              {company.instagram ? <ContactRow icon="instagram" text={company.instagram} /> : null}
              {company.phone ? <ContactRow icon="phone" text={company.phone} /> : null}
            </View>
            <View style={styles.footerDivider} />
            <View style={styles.taglineBlock}>
              <Text style={styles.tagline}>Ukusi koji se pamte.</Text>
              <View style={styles.taglineLine} />
            </View>
          </View>
          <Text style={styles.thankYou}>
            Hvala Vam na ukazanom povjerenju. Radujemo se prilici da Vaš događaj
            učinimo posebnim.
          </Text>
        </View>
      </Page>
    </Document>
  );
}

function BrandLogo({ size, logoUrl }: { size: number; logoUrl: string }) {
  const resolvedLogoUrl = withPdfBaseUrl(logoUrl);

  return (
    // React PDF Image is not a DOM image and does not support the HTML alt prop.
    // eslint-disable-next-line jsx-a11y/alt-text
    <Image
      src={resolvedLogoUrl}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}

function SectionHeading({
  icon,
  title,
}: {
  icon: IconName;
  title: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <IconCircle name={icon} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <View key={`${item}-${index}`} style={styles.listRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.listText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function CheckIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 15 15">
      <Circle cx="7.5" cy="7.5" r="7.5" fill="#050505" />
      <Path
        d="M4 7.5l2.2 2.2L11 4.9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    </Svg>
  );
}

function FinanceRow({
  label,
  value,
  emphasized = false,
  last = false,
}: {
  label: string;
  value: number;
  emphasized?: boolean;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.financeRow,
        emphasized ? styles.financeEmphasized : {},
        last ? styles.financeLast : {},
      ]}
    >
      <Text style={emphasized ? styles.financeStrong : styles.financeLabel}>
        {label}
      </Text>
      <Text style={emphasized ? styles.financeValueStrong : styles.financeValue}>
        {formatCurrency(value)}
      </Text>
    </View>
  );
}

type IconName =
  | "menu"
  | "drink"
  | "service"
  | "finance"
  | "notes"
  | "web"
  | "instagram"
  | "phone";

function IconCircle({ name }: { name: IconName }) {
  const paths: Record<Exclude<IconName, "web" | "instagram" | "phone">, string> = {
    menu: "M7 4v8M4 4v4c0 2 3 2 3 0V4M13 4v16M13 4c3 2 3 7 0 9",
    drink: "M6 3h12l-1 7c-.3 2-2 3-5 3s-4.7-1-5-3L6 3zm6 10v7m-4 0h8",
    service: "M4 17h16M6 17c0-6 3-9 6-9s6 3 6 9M12 5v3",
    finance: "M6 3h12v18H6V3zm2 3h8v3H8V6zm0 6h2m2 0h2m2 0h0M8 15h2m2 0h2m2 0h0M8 18h2m2 0h2m2 0h0",
    notes: "M6 3h10l3 3v15H6V3zm10 0v4h3M9 10h7M9 14h7M9 18h5",
  };
  return (
    <View style={styles.iconCircle}>
      <Svg width={19} height={19} viewBox="0 0 24 24">
        <Path
          d={paths[name as Exclude<IconName, "web" | "instagram" | "phone">]}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      </Svg>
    </View>
  );
}

function ContactRow({
  icon,
  text,
}: {
  icon: "web" | "instagram" | "phone";
  text: string;
}) {
  const symbol = icon === "web" ? "◎" : icon === "instagram" ? "▣" : "●";
  return (
    <View style={styles.contactRow}>
      <Text style={styles.contactIcon}>{symbol}</Text>
      <Text>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 27,
    paddingHorizontal: 31,
    paddingBottom: 112,
    backgroundColor: "#FFFFFF",
    color: "#111111",
    fontFamily: "Roboto",
    fontSize: 9.5,
    lineHeight: 1.42,
  },
  hero: {
    height: 150,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  heroCopy: { flexGrow: 1, marginLeft: 34 },
  title: { fontSize: 25, fontWeight: 700, letterSpacing: 0.2 },
  salutation: { marginTop: 18, fontSize: 10.5, fontWeight: 700 },
  introduction: { marginTop: 7, fontSize: 9.5, lineHeight: 1.5 },
  rule: { height: 0.65, backgroundColor: "#707070" },
  menuDrink: {
    minHeight: 196,
    flexDirection: "row",
    paddingTop: 17,
    paddingBottom: 14,
    paddingHorizontal: 8,
  },
  menuColumn: { width: "50%", paddingRight: 20 },
  drinkColumn: { width: "50%", paddingLeft: 22 },
  verticalRule: { width: 0.6, backgroundColor: "#8A8A8A" },
  sectionHeading: { flexDirection: "row", alignItems: "center" },
  iconCircle: {
    width: 33,
    height: 33,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#050505",
  },
  sectionTitle: { marginLeft: 10, fontSize: 11.5, fontWeight: 700 },
  sectionBody: { paddingLeft: 43, paddingTop: 7 },
  lead: { marginBottom: 5, fontSize: 10, fontWeight: 700 },
  menuSnapshotBlock: { marginBottom: 5 },
  menuMeta: { fontSize: 8.8, color: "#4B5563" },
  list: { paddingTop: 2 },
  listRow: { flexDirection: "row", paddingVertical: 2.1 },
  bullet: { width: 17, fontSize: 9 },
  listText: { flexGrow: 1, fontSize: 8.8 },
  servicesSection: { minHeight: 118, paddingTop: 16, paddingHorizontal: 8 },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingTop: 7,
    paddingLeft: 43,
  },
  serviceItem: {
    width: "50%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4.2,
  },
  serviceText: { marginLeft: 9, fontSize: 8.8 },
  empty: { paddingTop: 10, paddingLeft: 43, color: "#666666" },
  financeNotes: {
    minHeight: 196,
    flexDirection: "row",
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  financeColumn: { width: "54%", paddingRight: 20 },
  notesColumn: { width: "46%", paddingLeft: 22 },
  verticalRuleBottom: { width: 0.6, backgroundColor: "#8A8A8A" },
  financeTable: { paddingTop: 7, paddingLeft: 43 },
  financeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3.5,
    paddingHorizontal: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: "#D1D1D1",
  },
  financeEmphasized: {
    marginTop: 2,
    paddingVertical: 5,
    backgroundColor: "#E8E8E8",
    borderBottomWidth: 0,
  },
  financeLast: { marginTop: 5 },
  financeLabel: { fontSize: 8.8 },
  financeValue: { fontSize: 8.8 },
  financeStrong: { fontSize: 9.2, fontWeight: 700 },
  financeValueStrong: { fontSize: 10.2, fontWeight: 700 },
  notes: { paddingTop: 7, paddingLeft: 43 },
  footer: {
    position: "absolute",
    left: 31,
    right: 31,
    bottom: 18,
    backgroundColor: "#FFFFFF",
  },
  footerContent: {
    height: 93,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  footerDivider: {
    width: 0.6,
    height: 55,
    marginHorizontal: 24,
    backgroundColor: "#909090",
  },
  contact: { width: 155, rowGap: 7, fontSize: 7.7 },
  contactRow: { flexDirection: "row", alignItems: "center" },
  contactIcon: { width: 18, fontSize: 9, fontWeight: 700 },
  taglineBlock: { flexGrow: 1, alignItems: "center" },
  tagline: { fontSize: 13, fontStyle: "italic" },
  taglineLine: {
    width: 115,
    height: 0.9,
    marginTop: 7,
    backgroundColor: "#1A1A1A",
  },
  thankYou: {
    marginTop: -8,
    fontSize: 5.8,
    textAlign: "center",
    color: "#5A5A5A",
  },
});
