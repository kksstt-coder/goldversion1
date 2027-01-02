// Browser-safe KYC rules shared by the form, the server and the tests.
export const KYC_DOCUMENTS = [
  { value: "nrc", label: "NRC" },
  { value: "passport", label: "Passport" },
  { value: "driving_license", label: "Driving License" },
] as const;
export type KycDocument = (typeof KYC_DOCUMENTS)[number]["value"];
export const KYC_DOCUMENT_TYPES = ["nrc", "passport", "driving_license"] as const;

export type KycStatus = "none" | "pending" | "approved" | "rejected";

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
  documentType: KycDocument;
};
