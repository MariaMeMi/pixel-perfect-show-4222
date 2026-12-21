# RoseaSkin phone app

- RoseaSkin is a separate phone app from the Rose AI web app: it shares no accounts or personal data with `src/` and keeps a person's routines, check-ins and photos on the phone; its one server call is the read-only product library (`searchLibraryProducts`), sent through `lib/api.gen.ts`, so the web app's rules do not apply here.
- Routine, check-in and product rules live in `lib/skin.ts` with no React Native imports; screens call them through `lib/store.tsx`, and their requirement tests run with the root vitest suite in `src/test/roseaskin.requirement.test.ts`, so the rules are tested without a phone.
- Today's colours come from `routineColors(period)` (blush pink by morning, deep teal by evening), not the phone's light or dark setting; the other screens use the theme tokens.
- The camera module is loaded only through `lib/photo.ts`, which checks it exists first, because a phone shell built before it was added would crash on a direct import.
- Library products reach the shelf only through `addFromLibrary` in `lib/skin.ts`, and the server maps Rose AI categories to shelf kinds in `src/lib/api-schemas/catalog-product.ts`, so Rose AI's rosacea guidance never ships to the phone.
- The bottom bar is Home, History and the Scan action (`lib/tabs.ts`); History's two sections are the `DiaryList` and `ShelfList` components in `components/screens/`, not routes, so the bar stays at two tabs.
- A new person is sent to `/welcome` by the tab layouts through `needsWelcome`; quiz answers live in `SkinState.profile` on the phone.
