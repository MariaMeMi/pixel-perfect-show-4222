import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/delete-account")({
  head: () => ({
    meta: [
      { title: "Delete your account — Rose AI and RoseaSkin" },
      { name: "description", content: "How to delete your Rose AI or RoseaSkin account and what is removed." },
      { property: "og:title", content: "Delete your account — Rose AI and RoseaSkin" },
      { property: "og:description", content: "How to delete your Rose AI or RoseaSkin account and what is removed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DeleteAccountPage,
});

// The steps name the buttons as they are labelled in each app; keep them in step with those screens.
const CONTACT_EMAIL = "mariamitina.v@gmail.com";

const SECTIONS: [string, string][] = [
  [
    "In the RoseaSkin app",
    "Open Home, tap the person icon at the top right, then tap Delete account and confirm. The account is deleted straight away.",
  ],
  [
    "In Rose AI",
    "Sign in on this website, open Profile, then choose Delete my account and confirm. This also works if you only ever used RoseaSkin, because both use the same account.",
  ],
  [
    "What is deleted",
    "Your sign-in (email address and password), your saved conversations with Rosie and any photos you allowed us to store. One account covers both apps, so it is removed from both. This cannot be undone.",
  ],
  [
    "What is not deleted",
    "Routines, check-ins and scan results in RoseaSkin are kept only on your phone: remove the app to erase them. Readings and history in Rose AI are kept only in your browser: Profile has buttons to delete them. Records of past payments are kept.",
  ],
  [
    "Contact",
    "For privacy questions, or to ask us to delete your account or data, write to us at:",
  ],
];

function DeleteAccountPage() {
  return (
    <div className="animate-rise space-y-6">
      <header>
        <p className="eyebrow">Rose AI · RoseaSkin</p>
        <h1 className="mt-2 text-[2rem] leading-tight text-foreground">Delete your account</h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary-foreground">
          Rose AI and the RoseaSkin phone app share one account. You can delete it yourself at any time, from either one.
        </p>
      </header>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="surface space-y-2 p-5">
          <h2 className="text-lg text-foreground">{title}</h2>
          <p className="text-sm leading-relaxed text-secondary-foreground">{body}</p>
          {title === "Contact" ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block text-sm text-primary underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </section>
      ))}
      <Link to="/privacy" className="inline-block text-sm text-primary underline underline-offset-4">
        Privacy Policy
      </Link>
    </div>
  );
}
