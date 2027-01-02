import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { validateSlip } from "./deposit";
import { imageType } from "./image-type";
import { kycMessage, needsBack, type KycDetails, type KycStatus } from "./kyc";
import { isSignedByTronWallet } from "./tron-signature";

export type KycResult = { ok: true } | { ok: false; message: string };
const fail = (message: string): KycResult => ({ ok: false, message });

async function findProfileId(walletAddress: string): Promise<number | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("wallet_address", walletAddress)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.id ?? null;
}

const isStatus = (value: string): value is Exclude<KycStatus, "none"> =>
  ["pending", "approved", "rejected"].includes(value);

/** The latest submission's status and nothing else, since an address alone proves no ownership. */
export async function readKycStatus(walletAddress: string): Promise<KycStatus> {
  const profileId = await findProfileId(walletAddress);
  if (profileId === null) return "none";
  const { data, error } = await supabaseAdmin
    .from("kyc_submissions")
    .select("status")
    .eq("profile_id", profileId)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data && isStatus(data.status) ? data.status : "none";
}

export async function createKyc(
  input: KycDetails & { signature: string | null; front: File; back: File | null; selfie: File },
): Promise<KycResult> {
  const uploaded: string[] = [];
  const bucket = supabaseAdmin.storage.from("kyc-documents");
  try {
    if (
      input.signature &&
      !isSignedByTronWallet(kycMessage(input), input.signature, input.walletAddress)
    )
      return fail("The wallet signature could not be verified. Please try again.");
    if (needsBack(input.documentType) && !input.back)
      return fail("Please add the back of your document.");

    const profileId = await findProfileId(input.walletAddress);
    if (profileId === null) return fail("Account not found. Please reconnect your wallet.");
    const status = await readKycStatus(input.walletAddress);
    if (status === "pending" || status === "approved")
      return fail("Your KYC was already submitted.");

    const save = async (name: string, file: File) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = imageType(bytes);
      if (!type || validateSlip({ type, size: bytes.byteLength })) return null;
      const path = `${profileId}/${input.requestId}/${name}.${type === "image/png" ? "png" : "jpg"}`;
      const { error } = await bucket.upload(path, bytes, { contentType: type, upsert: true });
      if (error) throw new Error(error.message);
      uploaded.push(path);
      return path;
    };
    const front = await save("front", input.front);
    const back =
      needsBack(input.documentType) && input.back ? await save("back", input.back) : null;
    const selfie = await save("selfie", input.selfie);
    if (!front || !selfie || (needsBack(input.documentType) && !back)) {
      if (uploaded.length > 0) await bucket.remove(uploaded);
      return fail("Please use JPG or PNG photos up to 5MB.");
    }

    const { error } = await supabaseAdmin.from("kyc_submissions").insert({
      profile_id: profileId,
      full_name: input.fullName,
      document_type: input.documentType,
      document_number: input.documentNumber,
      front_path: front,
      back_path: back,
      selfie_path: selfie,
      wallet_signed: input.signature !== null,
    });
    // The photos stay: a repeated request uses the same paths as the one that was recorded.
    if (error?.code === "23505") return fail("Your KYC was already submitted.");
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    console.error("[KYC] Submission failed:", error);
    return fail("Could not submit your KYC. Please try again.");
  }
}
