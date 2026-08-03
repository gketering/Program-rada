export const storageBuckets = {
  offers: "offers-documents",
  invoices: "invoices-documents",
  incomingDocuments: "incoming-documents",
  eventPhotos: "event-photos",
} as const;

export type StorageBucketName = (typeof storageBuckets)[keyof typeof storageBuckets];
