# Roadmap
- [x] Show all 61 pending skincare/makeup listings without research or false verification; all 107 appear in All Products, unchecked labels/details verified on phone, seven catalog tests pass; existing 46-product recommendation set retained.
- [x] Apply revised tagline “Your everyday companion for rosacea and sensitive skin.”; Welcome/Home verified at phone and desktop widths in EN/DE/RU, with guest continuation to onboarding checked.
- [x] Add verified product library linked from skin/onboarding/routine results: all 46 public products queried in bounded database pages, preference ranking reuses routine scoring, filters/details/device favorites/comparison and EN/DE/RU mobile views browser-tested; routine-to-library flow and 12 rule tests pass. Existing recommendations and records preserved; missing product data stays unfilled.
- [x] Shorten consumer onboarding to goals and essential follow-ups before the photo; photo, signup, email and results steps preserved. Four rule tests pass; mobile guest redness and all-goals paths verified through the photo screen.
- [x] Fix customer/clinician dashboard routing with is_clinician() permission checks and explicit skin-workspace Home navigation; browser-tested customer Home/login and direct clinician URL denial, clinician dashboard and skin return; customer Data API reads return no private records, all clinician tables have RLS enabled, and 22 clinician/navigation tests pass.
- [x] Review existing Russian dictionaries against English and improve UI, articles, clinician and salon wording; keys, other languages and application code preserved. EN/DE/RU signup switching, Russian onboarding/article and mobile public pages verified. English-only email templates and dynamically generated AI output left unchanged under localization-only scope; signed-in clinician screens not browser-verified.
- [x] Extend hair advisor with separate reference catalog and salon inventory, required retail details, suitability ranking and four-step/five-product limits; 24 rule tests, authenticated inventory save/readback, collection/verification/isolation denial and real Ukrainian guest routine verified. QA stock removed; skin welcome unchanged.
- [ ] Complete manufacturer verification of remaining hair references and populate Mika inventory: needs reliable product identifiers/official evidence and salon-provided real prices, sizes, purchase links, approved images and availability; only Vitamino Color Shampoo is verified so far.
- [x] Add Ukrainian to Mika’s salon language choices, questionnaire, privacy text and generated routines; verified selection persistence, all eight questions, real Ukrainian results, contact skipping and consultation deletion; 10 salon tests pass.
- [x] Mika salon MVP: separate guest hair flow, editable branding, optional contact sharing, consent evidence, lead search/filters/status/CSV/deletion, AI routines, booking links and analytics; customer/admin flows, language switching, account isolation and 27 rule tests verified.
- [ ] Mika customer launch: needs salon-verified catalog, privacy contact/retention review and a real requested-report inbox test; optional account-saved hair routines are not included in this MVP.
- [x] Extend clinician workspace: My Patients, My Cases, private Photo Library and documents, linked histories, archive/restore; authenticated uploads, downloads, retained files, comparisons, mobile views and account isolation verified. Real patient use remains blocked pending healthcare safeguards.
- [x] Clinician MVP: separate entry and onboarding, dashboard, patient profiles, private photos, comparison, subjective progress and documentation; authenticated test flow and account isolation verified. Real patient use remains blocked pending healthcare safeguards.
- [x] Botox AI feature (separate section, Home card)
- [x] Add Botox AI choice to the "Check my skin" (Analyze) screen alongside Redness AI
- [x] Add "Rose AI" around the Check my skin area on Home (as card label)

- [x] Email results to user after email gate + first photo (needs sender domain)
- [x] My Skin Journey share card + referrals
- [x] Show redness and visible-lines face maps in first onboarding results
- [x] Add Rosie as an original rose-blossom cartoon onboarding guide and account-synced support companion
- [x] Make photo frames tappable camera shutters and remove separate capture buttons
- [x] AI Clinical Clues for clinician cases: AI Clues tab, 5-section analysis, ratings, save-to-notes, follow-up questions; verified end-to-end with a test account
- [ ] AI Voice Notes for clinicians: record → transcribe → structured SOAP/general note → approve & save; deferred to the separate clinician request, outside the current salon scope.

- [x] Community forum MVP: six categories, posts, comments, reactions, pseudonymous profiles, reporting, blocking, moderation dashboard, private photo storage with signed URLs, EN/DE/RU UI; public browsing, signed-in posting/commenting/reactions, rate limiting, own-content report hiding, anonymous posting block and Russian mobile UI browser-verified; 4 rule tests pass. Moderation dashboard verified by code only (test account is not a moderator).
- [x] Add "Meet others with rosacea" to the first-results screen so finished onboarding leads into the community; guest walkthrough browser-verified through to the community page.
- [ ] Make community forum photos private: the forum photo storage rule currently lets anyone download any forum photo; bind reads to the uploader (or serve only short-lived signed URLs) and re-verify that photos still display for readers. Chosen to publish first with this open; bucket currently holds no files.
- [x] Hide Rosea Plus purchase for English users during Pro price test
- [ ] Activate live Pro payments — waiting for Mary's approval
- [x] Paywall appears right after photo + email in onboarding and Rosacea AI; verified phone/desktop
- [x] Remove AI usage limits for Mary's own account (testing)

- [x] Add optional selfie comments with existing trigger choices, preserve them through results, and show them in Progress; save/readback tests and phone/desktop checks passed.

- [x] RoseaSkin phone app (separate from Rose AI, no rosacea focus): morning/evening routine to tick off, daily skin check-in with note and optional photo, diary calendar, product shelf, all kept on the phone; 10 rule tests pass and the full flow was checked in Quick view. Not checked on a real iPhone or Android phone; taking a photo was not exercised.
- [ ] RoseaSkin in the App Store and Google Play: needs Mary's paid Apple and Google developer accounts.

- [ ] RoseaSkin competitor-style flow (Mary chose all four parts, Dec 21 2026):
  - [x] Welcome screen and skin quiz (skin type, goals, budget) before the app opens, skippable; walked through in Quick view
  - [x] Home, Scan button and History (skin checks and products) in the bottom bar; walked through in Quick view. Scan today opens the skin check-in or the product library, not an AI scan.
  - [x] AI face scan with skin score: sign-in (email and password) only for scanning, selfie read once and not stored, score and five areas kept in History and on Home, 3 scans a day per account; walked through in Quick view with a test account. Not checked on a real phone; creating a brand-new account by email was not exercised end to end.
  - [ ] RoseaSkin password reset and a RoseaSkin-branded confirmation email: today the confirmation link opens Rose AI's site, and there is no forgotten-password step (Rose AI has none either).
  - [ ] Pro paid-plan screen — needs App Store / Google Play in-app purchases, which need Mary's developer accounts and prices
- [x] RoseaSkin uses Mary's palette (deep teal, dusty rose, blush pink, lavender, warm ivory), with new Today pictures and app icon; the icon reaches phones with the next app build.
- [x] RoseaSkin Shelf can add products from Rose AI's library; Rose AI must be published before a store build so the library is live.
- [x] RoseaSkin store-review fixes (Dec 21 2026): people agree on the scan screen before a selfie is sent, and the server refuses a scan without it; new people start with an empty app instead of made-up examples; "acne" and "dermatology" removed from the App Store keywords; the privacy policy covers RoseaSkin and a public /delete-account page explains deletion. Walked through in Quick view and the web preview; a full scan was not re-run.
- [ ] Before submitting RoseaSkin: publish Rose AI (the live https://xrosacea.com/privacy is still the old policy without RoseaSkin, and /delete-account is not live yet); the App Store listing already holds the privacy link; Mary enters https://xrosacea.com/privacy and https://xrosacea.com/delete-account in Play Console by hand; give Apple's reviewer a ready-made test login.
- [x] RoseaSkin product check (Dec 22 2026): Scan → Check a product; barcode looked up in Open Beauty Facts, else a photo of the ingredient list; signed-in only, 10 a day; results in History. A typed barcode was checked end to end in Quick view; the live barcode camera and the label photo need a real phone and a new app build.
- [x] RoseaSkin "Build my routine" button on Home (Dec 22 2026): a morning and evening routine picked from checked library products for the quiz answers; adding products by hand stays. Walked through in Quick view.
- [x] RoseaSkin welcome ends with a skippable first skin photo (AI face scan); Home greets with "Good morning, Beauty" / "Good evening, Beauty".
- [x] RoseaSkin features modelled on Skin Bliss (Dec 22 2026): Home shortcut row, a You tab (counts, shelf, saved, reviewed, checked, compare, routine starters, skin settings, account), routine starters by goal, saved products, star reviews with notes, and comparing two checked products. Walked through in Quick view; not checked on a real phone.
- [ ] RoseaSkin, not built from Skin Bliss: scan a whole shelf in one photo, custom named lists, guides and FAQ, Rate us, Follow us (needs Mary's social links), reminders.
- [x] RoseaSkin App Store page (Jan 1 2027): six iPhone screenshots made; description, keywords, promotional text, subtitle, privacy, support and marketing links, copyright and category sent to App Store Connect. A /support page was added to the website.
- [ ] RoseaSkin App Store, still open (Jan 1 2027): sent to Apple already: seven screenshots (a daily check-in one added on request), age rating (4+), price Free, every country except mainland China. Mary still: uploads a new build (the one Apple holds has the old bottle icon) and selects it; answers App Privacy; answers Content Rights; fills App Review Information (her name, phone, a test login; reviewer notes are drafted in chat); confirms the copyright name "2027 Maria Mitina". Then submit for review.
- [x] RoseaSkin app icon (Jan 1 2027): Mary chose the teal-hair face with open eyes on pink; it reaches phones and the App Store with the next build.
- [x] RoseaSkin App Store screenshots redesigned (Jan 1 2027) after comparing two competitors: headline, colour background, phone frame and a highlighted card on each; plain captures kept in expo/assets/app-store-plain.
- [ ] RoseaSkin Pro (update 1.1, after the free version is approved): paid plan through Apple's purchase system; waits on Apple's approval of version 1.0, Mary's Paid Apps agreement in App Store Connect, and her confirmation of the proposed prices ($5.99/month, $29.99/year).
- [x] RoseaSkin App Store keywords (Jan 2 2027): Mary's own list is on the App Store page and saved in the project (the first seven phrases; Apple allows 100 characters).
