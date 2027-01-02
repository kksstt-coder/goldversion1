// Browser-safe KYC rules shared by the form, the server and the tests.
export const KYC_DOCUMENTS = [
  { value: "nrc", label: "NRC", hasBack: true },
  { value: "passport", label: "Passport", hasBack: false },
  { value: "driving_license", label: "Driving License", hasBack: true },
] as const;
export type KycDocument = (typeof KYC_DOCUMENTS)[number]["value"];
export const KYC_DOCUMENT_TYPES = ["nrc", "passport", "driving_license"] as const;

export type KycStatus = "none" | "pending" | "approved" | "rejected";

export const needsBack = (type: KycDocument) =>
  KYC_DOCUMENTS.some((item) => item.value === type && item.hasBack);

/** Why an account may not withdraw yet, or null once its KYC is approved. */
export function kycBlock(status: KycStatus): string | null {
  if (status === "approved") return null;
  if (status === "pending")
    return "Your KYC is under review. You can withdraw once it is approved.";
  if (status === "rejected") return "Your KYC was not approved. Please submit it again.";
  return "Please complete KYC verification before withdrawing.";
}

export type KycDetails = {
  walletAddress: string;
  requestId: string;
  fullName: string;
  documentType: KycDocument;
  documentNumber: string;
};

/** What the owner signs in imToken to prove the KYC is for their own account. */
export function kycMessage(details: KycDetails): string {
  return [
    "GoldVault KYC verification",
    `Name: ${details.fullName}`,
    `Document: ${details.documentType}`,
    `Number: ${details.documentNumber}`,
    `Account: ${details.walletAddress}`,
    `Request: ${details.requestId}`,
  ].join("\n");
}
