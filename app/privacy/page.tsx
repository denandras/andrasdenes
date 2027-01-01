import type { Metadata } from "next";
import Link from "next/link";
import BottomNav from "@/components/bottom-nav";
import BrandMark from "@/components/brand-mark";

export const metadata: Metadata = {
  title: "Privacy – András Dénes | Trombonist",
  description:
    "Privacy policy for andrasdenes.com and the personal automation apps that András Dénes runs against his own Google account.",
  openGraph: {
    title: "Privacy – András Dénes | Trombonist",
    description: "Privacy policy for andrasdenes.com and András Dénes's personal automation apps.",
    url: "https://andrasdenes.com/privacy",
    images: [{ url: "/og-rec.jpg", width: 1200, height: 630, alt: "András Dénes – trombonist" }],
  },
};

const linkClass =
  "text-primary underline decoration-primary/40 underline-offset-2 transition-colors hover:decoration-primary";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background-dark text-neutral-100">
      <header className="sticky top-0 z-50 border-b border-neutral-border bg-background-dark/80 backdrop-blur-md">
        <div className="relative flex h-16 w-full items-center justify-center px-6">
          <div className="flex items-center gap-2">
            <BrandMark />
            <h1 className="font-display text-lg font-bold tracking-tight uppercase">Privacy</h1>
          </div>
          <div className="absolute top-1/2 right-6 -translate-y-1/2">
            <Link
              href="/"
              className="inline-flex min-h-6 items-center text-xs font-bold tracking-widest text-neutral-400 uppercase transition-colors hover:text-primary"
            >
              Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-10 pb-28">
        <p className="text-sm text-neutral-400">Last updated: 1 January 2027</p>

        <div className="mt-8 space-y-8 text-base leading-relaxed text-neutral-300">
          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Who runs this site
            </h2>
            <p className="mt-2">
              andrasdenes.com is the personal website of András Dénes, a trombonist based in Budapest,
              Hungary. Contact:{" "}
              <a className={linkClass} href="mailto:denandras@gmail.com">denandras@gmail.com</a>.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              What the site collects
            </h2>
            <p className="mt-2">
              The public pages are static and do not set advertising cookies. If you use the contact
              form, the name, email address and message you send are used only to answer you. Hosting
              and media delivery are handled by Vercel and a self-hosted object store; their servers
              keep ordinary technical logs (IP address, browser, time of request) for operation and
              abuse prevention.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Website analytics
            </h2>
            <p className="mt-2">
              This site measures traffic with Cloudflare Web Analytics. It counts page views in
              aggregate: it sets no cookies, stores nothing on your device, and does not build a
              profile of visitors, which is why no cookie banner is shown. The legal basis is our
              legitimate interest in knowing which pages are read (GDPR Art. 6(1)(f)).
              Cloudflare, Inc. (USA) processes the measurements on our behalf and keeps the last six
              months of data — the most recent seven days unsampled, older data aggregated to about
              10%.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Personal automation apps
            </h2>
            <p className="mt-2">
              András Dénes runs a private automation app (OAuth client name: <em>automation</em>) that
              connects to the Google account of its owner only. It requests Gmail, Google Calendar,
              Google Drive and Google Sheets access so that it can read and send the owner&rsquo;s own
              mail, manage the owner&rsquo;s own calendars and files, and keep the owner&rsquo;s own
              spreadsheets up to date.
            </p>
            <p className="mt-2">
              This app is not offered to the public, has no other users, and does not sell, share or
              transfer Google user data to third parties. Data obtained through Google APIs is used
              solely to perform the tasks the owner asks for, is stored on the owner&rsquo;s own
              machines and servers, and is deleted on request. Google API data is never used for
              advertising or for training machine-learning models.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Revoking access
            </h2>
            <p className="mt-2">
              The owner can revoke the app&rsquo;s access at any time at{" "}
              <a className={linkClass} href="https://myaccount.google.com/permissions">
                myaccount.google.com/permissions
              </a>
              . Revoking access removes the app&rsquo;s ability to read or change anything in the
              Google account.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Your rights
            </h2>
            <p className="mt-2">
              You can ask what personal data is held about you, ask for a copy, ask for correction, or
              ask for deletion by writing to the address above. Requests are answered within 30 days.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-100 uppercase">
              Adatvédelem magyarul
            </h2>
            <p className="mt-2">
              Ez az oldal Dénes András személyes weboldala. A nyilvános oldalak nem használnak
              hirdetési sütiket. A kapcsolatfelvételi űrlapon küldött adatokat kizárólag a válaszadásra
              használjuk. A tulajdonos saját, privát automatizáló alkalmazása (OAuth kliens:{" "}
              <em>automation</em>) kizárólag a tulajdonos Google-fiókjához kapcsolódik, Gmail,
              Naptár, Drive és Táblázatok hozzáféréssel, a tulajdonos saját feladatainak elvégzésére.
              Az így kapott adatokat harmadik félnek nem adjuk át, hirdetésre nem használjuk, és a
              hozzáférést a fiók tulajdonosa bármikor visszavonhatja a{" "}
              <a className={linkClass} href="https://myaccount.google.com/permissions">
                Google fiókhozzáférések
              </a>{" "}
              oldalon. Adatkérés, helyesbítés vagy törlés: denandras@gmail.com. A látogatottságot a
              Cloudflare Web Analytics méri: sütit és helyi tárolót nem használ, semmit nem tárol a
              látogató eszközén, csak összesített oldalmegtekintéseket számol (jogalap: jogos érdek,
              GDPR 6. cikk (1) f)); az adatfeldolgozó a Cloudflare, Inc. (Egyesült Államok), az adatok
              legfeljebb hat hónapig érhetők el.
            </p>
          </section>
        </div>
      </main>

      <BottomNav active="none" />
    </div>
  );
}
