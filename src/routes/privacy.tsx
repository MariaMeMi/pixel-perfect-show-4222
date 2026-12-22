import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Rose AI" },
      { name: "description", content: "How Rose AI and the RoseaSkin app handle your photos, email address and skin data." },
      { property: "og:title", content: "Privacy Policy — Rose AI" },
      { property: "og:description", content: "How Rose AI and the RoseaSkin app handle your photos, email address and skin data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

const CONTACT_EMAIL = "mariamitina.v@gmail.com";

const SECTIONS: [string, string][] = [
  [
    "Photos",
    "Your photos are sent securely to our AI provider only to create your reading and are not stored on our servers — unless you tick “Allow Rose AI to store my photo” during your skin check, in which case it is kept privately and you can delete it anytime in Profile. If you choose, a copy is also kept on this device (you can turn this off or delete photos anytime in Profile). Botox AI photos are never kept after the reading, except diary photos you add yourself, which stay on this device.",
  ],
  [
    "Results and check-ins",
    "Your readings, check-ins and history are stored only on this device. We do not upload them to our servers.",
  ],
  [
    "Email address",
    "If you enter your email, we store it together with which feature you used (redness or facial lines) to give you access to your results and send product updates. It is never shown publicly or sold. To have it deleted, contact us.",
  ],
  [
    "Usage statistics",
    "We count anonymous steps (for example, 'analysis started' or 'email submitted') with a random session code to improve the product. These never include your photos, results, health information or email.",
  ],
  [
    "RoseaSkin phone app",
    "RoseaSkin is our separate skincare app for iPhone and Android. Your routines, products, check-ins, notes, check-in photos, skin quiz answers and scan results are kept on your phone only. Removing the app removes them. Searching the product library in RoseaSkin sends what you type to our server to find matching products.",
  ],
  [
    "RoseaSkin skin scans",
    "A skin scan in RoseaSkin needs an account and runs only after you agree on the scan screen. Your selfie, skin type and goals are then sent through our AI service provider, Lovable, to OpenAI to be read once. We do not store the selfie on our servers and do not use it to identify you. We count how many scans each account makes so the service stays fair.",
  ],
  [
    "RoseaSkin product checks",
    "Checking a product in RoseaSkin needs an account. A barcode is looked up in Open Beauty Facts, a public product database, which receives only the barcode number. The ingredient list, or your photo of it, is then sent with your skin type through Lovable to OpenAI to be read once. We do not store the photo. Results are kept on your phone.",
  ],
  [
    "Accounts",
    "An account holds your email address and a password we cannot read. If you sign in with Google or Apple, they confirm your email address to us. Rose AI and RoseaSkin use the same accounts, so one email works in both. To keep you signed in, Rose AI saves your sign-in in your browser and RoseaSkin saves it in your phone's secure storage.",
  ],
  [
    "Payments",
    "Rosea.AI Pro payments are handled by Stripe, which receives your payment details. We keep a record of which account has paid and of past payments.",
  ],
  [
    "Visitor statistics",
    "We use Lovable's visitor analytics on this website. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify you. It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year. We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you. Lovable collects this data for us.",
  ],
  [
    "Cookies and fonts",
    "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. Our pages load their fonts from Google Fonts, so your browser connects to Google when a page opens.",
  ],
  [
    "Deleting your account",
    "You can delete your account yourself at any time: in Rose AI under Profile, or in RoseaSkin under Account. One account covers both apps, so deleting it in one removes it from the other. This removes your sign-in, your saved conversations with Rosie and any photos you allowed us to store.",
  ],
  [
    "Contact",
    "For privacy questions, or to ask us to delete your account or data, write to us at:",
  ],
  [
    "Not medical advice",
    "Rose AI is an educational wellness tool. It does not diagnose conditions and doesn't replace a qualified medical professional.",
  ],
];

function PrivacyPage() {
  return (
    <div className="animate-rise space-y-6">
      <header>
        <p className="eyebrow">Rose AI</p>
        <h1 className="mt-2 text-[2rem] leading-tight text-foreground">Privacy Policy</h1>
      </header>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="surface space-y-2 p-5">
          <h2 className="text-lg text-foreground">{title}</h2>
          <p className="text-sm leading-relaxed text-secondary-foreground">{body}</p>
          {title === "Visitor statistics" ? (
            <a
              href="https://lovable.dev/privacy"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-sm text-primary underline underline-offset-4"
            >
              Lovable's privacy policy explains how it handles it.
            </a>
          ) : null}
          {title === "Deleting your account" ? (
            <Link to="/delete-account" className="inline-block text-sm text-primary underline underline-offset-4">
              How to delete your account
            </Link>
          ) : null}
          {title === "Contact" ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block text-sm text-primary underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </section>
      ))}
      <Link to="/" className="inline-block text-sm text-primary underline underline-offset-4">
        ← Home
      </Link>
    </div>
  );
}
