import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, Check, ChevronDown, ChevronLeft, Clock, Info, Send, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DepositBack, DepositFrame } from "@/components/DepositFrame";
import bgUrl from "@/assets/notifications-background.webp";
import { KYC_DOCUMENTS, type KycDocument, type KycStatus } from "@/lib/kyc";
import { kycStatusQuery } from "@/lib/kyc-query";
import { submitKyc } from "@/lib/kyc.functions";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { useWallet } from "@/lib/wallet-context";

const title = "KYC Verification — GoldVault Exchange";
const description = "Verify your identity to unlock withdrawals on your GoldVault account.";

export const Route = createFileRoute("/kyc")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KycPage,
});

function KycPage() {
  const { address } = useWallet();
  const { data: status, isError, refetch } = useQuery(kycStatusQuery(address));
  return (
    <DepositFrame>
      <main className="min-h-dvh bg-navy-deep">
        <div
          className="mx-auto min-h-dvh w-full max-w-[430px] bg-background px-[15px] pb-[26px] text-foreground"
          style={{ backgroundImage: `url(${bgUrl})`, backgroundSize: "100% 100%" }}
        >
          <header className="grid h-[50px] grid-cols-[30px_minmax(0,1fr)_30px] items-center pt-[6px]">
            <DepositBack fallback="/profile" className="dp-header-control">
              <ChevronLeft className="size-[17px]" strokeWidth={2.4} aria-hidden="true" />
            </DepositBack>
            <h1 className="truncate text-center text-[17px] leading-none font-bold">
              KYC Verification
            </h1>
          </header>
          {status === undefined ? (
            isError ? (
              <section className="dp-glow-card mt-[10px] rounded-[18px] p-6 text-center text-sm">
                <p>KYC status could not be loaded.</p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="dp-gold-surface mt-3 h-10 rounded-full px-6 font-bold text-on-gold"
                >
                  Try again
                </button>
              </section>
            ) : (
              <div
                role="status"
                aria-label="Loading KYC status"
                className="dp-glow-card mt-[10px] h-[160px] animate-pulse rounded-[18px] motion-reduce:animate-none"
              />
            )
          ) : status === "pending" || status === "approved" ? (
            <StatusCard status={status} />
          ) : (
            <KycForm rejected={status === "rejected"} />
          )}
        </div>
      </main>
    </DepositFrame>
  );
}

function StatusCard({ status }: { status: Extract<KycStatus, "pending" | "approved"> }) {
  const approved = status === "approved";
  const Icon = approved ? ShieldCheck : Clock;
  return (
    <section className="dp-glow-card-gold mt-[10px] flex flex-col items-center rounded-[18px] px-5 py-8 text-center">
      <Icon
        className={`size-14 ${approved ? "text-trade-up" : "text-gold"}`}
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <h2 className="mt-3 text-lg font-bold">{approved ? "Verified" : "Under Review"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {approved
          ? "Your identity is verified. You can withdraw your funds."
          : "We are checking your documents. You can withdraw once they are approved."}
      </p>
    </section>
  );
}

type Photos = Partial<Record<"front" | "back", File>>;

function KycForm({ rejected }: { rejected: boolean }) {
  const { address } = useWallet();
  const queryClient = useQueryClient();
  const send = useServerFn(submitKyc);
  const [documentType, setDocumentType] = useState<KycDocument>("nrc");
  const [photos, setPhotos] = useState<Photos>({});
  const requestId = useRef<string | null>(null);

  const submit = useMutation({
    mutationFn: async () => {
      const { front, back } = photos;
      if (!address || !front || !back)
        return { ok: false as const, message: "Please add all photos." };
      requestId.current ??= crypto.randomUUID();
      const data = new FormData();
      data.set("walletAddress", address);
      data.set("requestId", requestId.current);
      data.set("documentType", documentType);
      data.set("front", front);
      data.set("back", back);
      return send({ data });
    },
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.message);
      } else {
        toast.success("KYC submitted. Waiting for approval.");
      }
      void queryClient.invalidateQueries({ queryKey: ["kyc-status", address] });
    },
    onError: () => toast.error("Could not submit your KYC. Please try again."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (submit.isPending) return;
    const error = !photos.front
      ? "Please add the front of your document."
      : !photos.back
        ? "Please add the back of your document."
        : null;
    if (error) {
      toast.error(error);
      return;
    }
    submit.mutate();
  };

  const photo = (key: keyof Photos, label: string) => (
    <PhotoField
      label={label}
      file={photos[key]}
      onPick={(file) => setPhotos((current) => ({ ...current, [key]: file }))}
    />
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mt-[10px]">
      <fieldset disabled={submit.isPending} className="min-w-0">
        <section className="dp-glow-card-gold rounded-[18px]">
          <div className="dp-field-surface flex items-center gap-3 rounded-t-[16px] px-3 py-[10px]">
            {rejected ? (
              <XCircle className="size-7 shrink-0 text-destructive" aria-hidden="true" />
            ) : (
              <Info className="size-7 shrink-0 text-gold" aria-hidden="true" />
            )}
            <p className="min-w-0 text-[12.5px] leading-[1.3]">
              {rejected
                ? "Your KYC was not approved. Please check your details and submit again."
                : "Verify your identity to withdraw. Make sure every photo is clear and readable."}
            </p>
          </div>
          <div className="flex flex-col gap-[12px] px-[10px] pt-[12px] pb-[14px]">
            <div>
              <label htmlFor="document-type" className="pl-1 text-[13.5px] font-medium">
                Document Type <span className="text-destructive">*</span>
              </label>
              <div className="relative mt-1.5">
                <select
                  id="document-type"
                  value={documentType}
                  onChange={(event) => {
                    setDocumentType(event.target.value as KycDocument);
                    setPhotos({});
                  }}
                  className="dp-field-surface h-[44px] w-full appearance-none rounded-[10px] border border-border px-[12px] pr-9 text-[15px] font-medium text-foreground outline-hidden focus:border-gold"
                >
                  {KYC_DOCUMENTS.map(({ value, label }) => (
                    <option key={value} value={value} className="bg-navy-deep text-foreground">
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gold"
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {photo("front", "Front Photo")}
              {photo("back", "Back Photo")}
            </div>
          </div>
        </section>
        <button
          type="submit"
          className="dp-gold-surface mx-[3px] mt-[12px] flex h-[44px] w-[calc(100%_-_6px)] items-center justify-center gap-2 rounded-full text-[14px] font-bold text-on-gold"
        >
          <Send className="size-5" strokeWidth={2.5} aria-hidden="true" />
          {submit.isPending ? "Submitting…" : "Submit Verification"}
        </button>
      </fieldset>
    </form>
  );
}

function PhotoField({
  label,
  file,
  onPick,
}: {
  label: string;
  file: File | undefined;
  onPick: (file: File) => void;
}) {
  const [reading, setReading] = useState(false);
  const onChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const picked = input.files?.[0];
    if (!picked) return;
    setReading(true);
    try {
      onPick(await shrinkPhoto(picked));
    } catch {
      toast.error("This photo could not be read. Please use a JPG or PNG photo.");
    } finally {
      input.value = "";
      setReading(false);
    }
  };
  return (
    <label className="dp-field-surface flex h-[112px] min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-gold px-2 text-center focus-within:outline-2 focus-within:outline-gold">
      <input
        type="file"
        accept="image/jpeg,image/png"
        aria-label={label}
        className="sr-only"
        onChange={(event) => void onChange(event)}
      />
      {file ? (
        <Check className="size-6 shrink-0 text-gold" aria-hidden="true" />
      ) : (
        <Camera className="size-6 shrink-0 text-gold" strokeWidth={1.7} aria-hidden="true" />
      )}
      <span className="w-full truncate text-[12px] font-semibold">{label}</span>
      <span className="w-full truncate text-[10.5px] text-muted-foreground">
        {reading ? "Reading photo…" : file ? file.name : "Tap to upload"}
      </span>
    </label>
  );
}
