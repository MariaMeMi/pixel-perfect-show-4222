# RoseaSkin phone app

- RoseaSkin is a separate phone app from the Rose AI web app: routines, check-ins, photos, quiz answers and scan results stay on the phone, and it reads none of a person's Rose AI data; its server calls go through `lib/api.gen.ts` only (the read-only product library, the face scan and account deletion). Sign-in exists only so the paid AI face scan has a verified caller, and uses the same accounts as Rose AI, so the web app's rules do not otherwise apply here.
- Routine, check-in and product rules live in `lib/skin.ts` with no React Native imports; screens call them through `lib/store.tsx`, and their requirement tests run with the root vitest suite in `src/test/roseaskin.requirement.test.ts`, so the rules are tested without a phone.
- Today's colours come from `routineColors(period)` (blush pink by morning, deep teal by evening), not the phone's light or dark setting; the other screens use the theme tokens.
- The camera module is loaded only through `lib/photo.ts`, which checks it exists first, because a phone shell built before it was added would crash on a direct import.
- Library products reach the shelf only through `addFromLibrary` in `lib/skin.ts`, and the server maps Rose AI categories to shelf kinds in `src/lib/api-schemas/catalog-product.ts`, so Rose AI's rosacea guidance never ships to the phone.
- The bottom bar is Home, History and the Scan action (`lib/tabs.ts`); History's two sections are the `DiaryList` and `ShelfList` components in `components/screens/`, not routes, so the bar stays at two tabs.
- A new person is sent to `/welcome` by the tab layouts through `needsWelcome`; quiz answers live in `SkinState.profile` on the phone.
- The face scan (`scanSkin` in `src/routes/api/public/skin-scan.ts`) requires sign-in, is capped by `enforceAiLimit`, never stores the selfie, and works out the overall score on the server from the area scores (`src/lib/api-schemas/skin-scan.ts`), so the model cannot set it.
- Account deletion for both apps goes through `deleteUserAccount` in `src/lib/account.server.ts`, because the accounts are shared and the cleanup must stay the same.
- Sign-up rules live in `lib/account-rules.ts` (no React Native imports) and mirror `src/lib/email-rules.ts`; a root test keeps the two in step because Metro cannot import from `src/`.
