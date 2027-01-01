import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — Rose AI and RoseaSkin" },
      { name: "description", content: "Help with the RoseaSkin phone app and Rose AI, and how to contact us." },
      { property: "og:title", content: "Support — Rose AI and RoseaSkin" },
      { property: "og:description", content: "Help with the RoseaSkin phone app and Rose AI, and how to contact us." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SupportPage,
});

// The answers name the buttons as they are labelled in the RoseaSkin app; keep them in step with those screens.
const CONTACT_EMAIL = "mariamitina.v@gmail.com";

const SECTIONS: [string, string][] = [
  [
    "Contact us",
    "Questions, problems or ideas about RoseaSkin or Rose AI? Write to us and we will reply by email:",
  ],
  [
    "The skin scan will not start",
    "The skin scan needs a free account and your agreement to send your selfie to be read. Sign in, turn on the switch on the scan screen, then take your photo in good light with your whole face in view.",
  ],
  [
    "A barcode was not found",
    "Not every product is in the public product database yet. When a barcode is not found, RoseaSkin offers to read a photo of the ingredient list instead.",
  ],
  [
    "Where my routine and results are kept",
    "Routines, check-ins, scan results and product checks in RoseaSkin are kept only on your phone. Removing the app erases them, and they do not move to a new phone.",
  ],
  [
    "Not medical advice",
    "RoseaSkin and Rose AI give general skincare information. They do not diagnose or treat any condition. See a doctor about anything that worries you.",
  ],
];

function SupportPage() {
  return (
    <div className="animate-rise space-y-6">
      <header>
        <p className="eyebrow">Rose AI · RoseaSkin</p>
        <h1 className="mt-2 text-[2rem] leading-tight text-foreground">Support</h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary-foreground">
          Help with the RoseaSkin phone app and Rose AI.
        </p>
      </header>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="surface space-y-2 p-5">
          <h2 className="text-lg text-foreground">{title}</h2>
          <p className="text-sm leading-relaxed text-secondary-foreground">{body}</p>
          {title === "Contact us" ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block text-sm text-primary underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </section>
      ))}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Link to="/delete-account" className="inline-block text-sm text-primary underline underline-offset-4">
          Delete your account
        </Link>
        <Link to="/privacy" className="inline-block text-sm text-primary underline underline-offset-4">
          Privacy Policy
        </Link>
      </div>
    </div>
  );
}
