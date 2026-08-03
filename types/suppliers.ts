export type SupplierStatus = "Aktivan" | "Neaktivan";

export type Supplier = {
  id: string;
  code: string;
  name: string;
  city: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  postalCode: string;
  jib: string;
  pdvNumber: string;
  accountNumber: string;
  bankName: string;
  website: string;
  note: string;
  status: SupplierStatus;
  purchaseConnections: number;
  createdAt: string;
  updatedAt: string;
};
