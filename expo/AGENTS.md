# RoseaSkin phone app

- RoseaSkin is a separate phone app from the Rose AI web app: it shares no accounts, data or server code with `src/`, and keeps everything on the phone, so the web app's rules do not apply here.
- Routine, check-in and product rules live in `lib/skin.ts` with no React Native imports; screens call them through `lib/store.tsx`, and their requirement tests run with the root vitest suite in `src/test/roseaskin.requirement.test.ts`, so the rules are tested without a phone.
- Today's colours come from `routineColors(period)` (amber by morning, bottle-brown by evening), not the phone's light or dark setting; the other screens use the theme tokens.
- The camera module is loaded only through `lib/photo.ts`, which checks it exists first, because a phone shell built before it was added would crash on a direct import.
