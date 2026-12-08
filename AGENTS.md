<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The Botox photo endpoint accepts either one relaxed baseline image or four distinct expression images; this keeps onboarding fast without pretending one image shows expressions.
- Reuse the shared facial-lines map for both onboarding and Botox AI; one-photo onboarding results may only mark lines visible at rest because expression is unobserved.
- Treat onboarding as a focused first-run experience: hide the main app navigation until onboarding is completed, because new users should not enter the app shell first.
- Keep the pre-photo onboarding sequence in buildSteps limited to goals and relevant symptoms/treatment timing; retaining the existing answer schema preserves saved profiles and OAuth resumes.
- Paid access = legacy user_plans row OR active Pro row in subscriptions (per user+environment), written only server-side after Stripe verification (pro.functions verify fn or webhook); payment_events (server-only) records paid invoices/refunds per pricing group for experiment reporting; clients only read their own rows — never trust browser payment status.
- Pro price-test groups and price ids live only in src/lib/pro/pricing.ts; group is sticky per device and copied into Stripe subscription metadata so revenue, refunds and cancellations stay attributable.
- Clinician routes live beneath the authenticated clinician layout and bypass the consumer shell; navigation and the server-side layout check use is_clinician(), never profile presence, and every data operation is separately protected by account-scoped RLS. Explicit skin-workspace navigation bypasses only the home redirect, never authorization.
- Clinician enrollment and patient creation use validated database functions that atomically establish unverified membership and owner-only authorization; sensitive records never enter consumer local storage.
- Clinician photos use the private clinician-test-photos bucket with short-lived signed URLs, and clinician account removal goes through deletion requests to avoid bypassing retention review.
- Clinical cases are patient children; database triggers enforce same-patient case and treatment links across documents, photos and documentation to prevent cross-record association.
- Archive mutations update only archival state, retaining files and history; authenticated owner reads include archived records so restoration remains possible.
- Related documents use a separate private clinician-test-documents bucket with short-lived signed downloads; file association and library filters never replace account-scoped authorization.
- UI text not yet keyed in i18n is translated at runtime by AutoTranslate using src/locales/ui.<lang>.json keyed by exact English source; when adding new English UI strings, add their ru/de entries there (or use i18n keys).
- Salon hair flows live under /hair and bypass the consumer shell; salon-admin membership and RLS isolate salons, guest consultation secrets are hashed, and contact-free results never create leads.
- Salon language selection is persisted separately from the consumer skin language; salon-only locales must not change the skin experience.
- Hair product references are trusted, server-managed records; salon inventory retains its own IDs and owner-scoped permissions, and collection references cannot become retail products.
- Hair recommendation eligibility uses verified reference suitability and available salon inventory (price, size and image are optional), never AI-invented product facts or retail price ranking; historical reports retain their previous schema while new reports enforce current limits.
- Community forum lives under /community inside the consumer shell; members post under pseudonymous community_profiles (never real names/emails), writes go through requireSupabaseAuth server functions with forum_consume_limit rate limiting, and community photos use the private community-media bucket with signed URLs because workspace policy blocks public buckets.
- Paid AI endpoints (/api/analyze, /api/botox, /api/rosie-chat, /api/scan-product) call enforceAiLimit (src/lib/ai-limits.server.ts) before the model; keys by verified user id or hashed guest IP (guest-only caps live in GUEST_AI_LIMITS) and fails closed, so public endpoints cannot run up AI spend.
- Skincare/makeup catalog imports retain verification_status='pending'; active pending listings may be browsed with an unchecked-details label, while routine recommendations explicitly require verified rows to avoid unsupported suitability claims. Keep (normalized_key, category) unique to block duplicates.
- Product library reads active verified and pending listings in bounded public read-only pages; its Recommended view includes only verified rows and reuses routine scoring, while favorites/preferences stay on-device to preserve guest privacy.
- English Rosacea AI results for non-paying callers return only the free preview; the full result is kept server-side in locked_analyses and released by unlockAnalysis after a server paid-access check (environment derived from host, not the browser), so the paywall is not frontend-only.
- Skin-check photos are stored server-side only with explicit per-check consent (private skin-check-photos bucket, server-only skin_photos table); guests delete via a hashed device key, owner review checks verified user id server-side, because photos are sensitive data.
- Marketing site lives at /site and /our-story (outside the app shell) with its own site-* color tokens; CTAs link to the app domain so the site can move to its own domain later.
- New AI calls use @lovable.dev/ai-gateway (types in src/generated/ai-gateway, regenerate with `bunx ai-gateway generate`); older endpoints still call the gateway with fetch and are left as they are.
- Product scan (/scan, guest-accessible; app nav only after onboarding) never stores the label photo; flagged counts are derived server-side from the ingredient list (src/lib/scan/types.ts), not the model.
- Example email domains are refused via src/lib/email-rules.ts in sign-up forms and submitEmail (forms, server agree); suspicious_account_records is server-only, filled before deletions.
