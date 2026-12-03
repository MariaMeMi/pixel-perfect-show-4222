import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, ChevronDown, Loader2, ScanLine, Upload } from "lucide-react";
import { aiHeaders } from "@/lib/ai-auth-header";
import { track } from "@/lib/experiment";
import { useI18n } from "@/lib/i18n";
import { ONBOARDING_KEY } from "@/lib/onboarding/flow";
import type { ProductScan } from "@/lib/scan/types";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Scan a product — Rose AI ingredient check" },
      { name: "description", content: "Photograph a skincare or makeup ingredient list and see which ingredients may irritate sensitive skin and rosacea." },
      { property: "og:title", content: "Scan a product — Rose AI ingredient check" },
      { property: "og:description", content: "See which ingredients may irritate sensitive skin and rosacea." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanPage,
});

/** Label text needs more detail than a selfie, so keep the long side up to 1600px. */
function shrink(file: File) {
  return new Promise<string>((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("unreadable")); };
    img.src = url;
  });
}

function ScanPage() {
  const { lang } = useI18n();
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [scan, setScan] = useState<ProductScan>();
  const [showAll, setShowAll] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [guestLimit, setGuestLimit] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ONBOARDING_KEY);
      setOnboarded(Boolean(raw && (JSON.parse(raw) as { completedAt?: string }).completedAt));
    } catch { /* stays false */ }
  }, []);

  async function run(payload: { image?: string; text?: string }) {
    setBusy(true); setError(""); setGuestLimit(false); setScan(undefined); setShowAll(false);
    track("product_scan_started", "onboarding");
    try {
      const r = await fetch("/api/scan-product", {
        method: "POST",
        headers: await aiHeaders(),
        body: JSON.stringify({ ...payload, lang }),
      });
      if (r.status === 429) {
        const info = (await r.json().catch(() => ({}))) as { guest?: boolean };
        setGuestLimit(Boolean(info.guest));
        setError(info.guest
          ? "You've used your 5 free scans for this month. Create a free account to scan up to 3 products a day."
          : "You've reached today's scan limit. Please try again tomorrow.");
        return;
      }
      if (!r.ok) { setError("We couldn't check this product right now. Please try again."); return; }
      const data = (await r.json()) as ProductScan;
      if (!data.readable) { setError("We couldn't read an ingredient list. Try a sharper, closer photo of the ingredients, or paste them below."); return; }
      setScan(data);
      track("product_scan_completed", "onboarding");
    } catch {
      setError("We couldn't check this product right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try { await run({ image: await shrink(file) }); }
    catch { setError("We couldn't open that photo. Please try another one."); }
  }

  const flagged = scan?.ingredients.filter((i) => i.flag !== "none") ?? [];
  const pill = "flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-semibold disabled:opacity-60";

  return (
    <div className="animate-rise space-y-5 pt-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back</Link>

      <div className="surface-lift gradient-dawn space-y-5 p-6">
        <div className="text-center">
          <p className="eyebrow">Ingredient check</p>
          <h1 className="mt-2 font-display text-[1.9rem] leading-tight text-foreground">Scan a product</h1>
          <p className="mt-3 text-sm leading-relaxed text-secondary-foreground">Take a photo of the ingredient list on the back of your skincare or makeup. We'll show how many ingredients may irritate sensitive skin and rosacea.</p>
        </div>

        {busy ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-semibold text-foreground">Reading the ingredients…</p>
          </div>
        ) : !scan && (
          <div className="space-y-3">
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
            <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
            <button type="button" onClick={() => cameraRef.current?.click()} className={`${pill} gradient-rose text-primary-foreground shadow-[var(--shadow-lift)]`}><Camera className="h-5 w-5" /> Take a photo</button>
            <button type="button" onClick={() => uploadRef.current?.click()} className={`${pill} border border-border bg-card text-foreground`}><Upload className="h-5 w-5" /> Upload a photo</button>
            <div className="pt-2">
              <label htmlFor="scan-text" className="text-sm font-semibold text-foreground">Or paste the ingredients</label>
              <textarea id="scan-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={4000} placeholder="Aqua, Glycerin, Niacinamide…"
                className="mt-2 w-full rounded-2xl border border-border bg-card px-4 py-3 text-base text-foreground outline-none focus:border-primary" />
              <button type="button" disabled={text.trim().length < 10} onClick={() => void run({ text })} className={`${pill} mt-2 border border-primary bg-card text-primary`}><ScanLine className="h-5 w-5" /> Check ingredients</button>
            </div>
            <p className="text-center text-xs text-muted-foreground">Your product photo is only used for this check and is not saved.</p>
          </div>
        )}

        {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        {guestLimit && <Link to="/welcome" className={`${pill} gradient-rose text-primary-foreground shadow-[var(--shadow-lift)]`}>Create a free account</Link>}
      </div>

      {scan && (
        <>
          <section className="surface-lift space-y-4 p-6" aria-label="Scan result">
            {scan.productName && <p className="text-center text-sm font-semibold text-muted-foreground" data-no-translate>{scan.productName}</p>}
            <div className="text-center">
              <p className={`font-display text-7xl leading-none ${scan.flaggedCount ? "text-primary" : "text-foreground"}`} data-testid="flagged-count" data-no-translate>{scan.flaggedCount}</p>
              <p className="mt-2 text-base font-semibold text-foreground">ingredients that may irritate sensitive skin or rosacea</p>
              <p className="mt-1 text-sm text-muted-foreground"><span>Ingredients found:</span> <span data-testid="total-count" data-no-translate>{scan.total}</span></p>
            </div>
            {scan.summary && <p className="text-sm leading-relaxed text-secondary-foreground" data-no-translate>{scan.summary}</p>}

            {flagged.length > 0 ? (
              <ul className="space-y-2.5">
                {flagged.map((i) => (
                  <li key={i.name} className="rounded-2xl border border-border bg-card p-4">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <p className="min-w-0 break-words font-semibold text-foreground" data-no-translate>{i.name}</p>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${i.flag === "high" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{i.flag === "high" ? "Common trigger" : "May irritate"}</span>
                    </div>
                    {i.reason && <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground" data-no-translate>{i.reason}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-secondary px-4 py-3 text-center text-sm font-medium text-secondary-foreground">We didn't spot any common triggers in this list.</p>
            )}

            <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground">
              <span>All ingredients</span><ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
            </button>
            {showAll && <p className="text-sm leading-relaxed text-secondary-foreground" data-no-translate>{scan.ingredients.map((i) => i.name).join(", ")}</p>}

            <p className="text-xs leading-relaxed text-muted-foreground">General information, not medical advice. Everyone's skin reacts differently — an ingredient listed here may be fine for you, and amounts matter.</p>
          </section>

          <div className="space-y-2.5 pb-4">
            <button type="button" onClick={() => { setScan(undefined); setText(""); }} className={`${pill} border border-border bg-card text-foreground`}><ScanLine className="h-5 w-5" /> Scan another product</button>
            <Link to={onboarded ? "/analyze" : "/onboarding"} className={`${pill} gradient-rose text-primary-foreground shadow-[var(--shadow-lift)]`}>Check my skin with Rose AI</Link>
          </div>
        </>
      )}
    </div>
  );
}
