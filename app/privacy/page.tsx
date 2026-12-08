import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy – András Dénes | Trombonist",
  description:
    "Privacy policy for andrasdenes.com and the personal automation apps that András Dénes runs against his own Google account.",
  openGraph: {
    title: "Privacy – András Dénes | Trombonist",
    description: "Privacy policy for andrasdenes.com and András Dénes's personal automation apps.",
    url: "https://andrasdenes.com/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-24 text-neutral-dark">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Privacy</h1>
      <p className="mt-3 text-sm text-neutral-dark/60">Last updated: 8 December 2026</p>

      <div className="mt-10 space-y-8 text-base leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold">Who runs this site</h2>
          <p className="mt-2">
            andrasdenes.com is the personal website of András Dénes, a trombonist based in Budapest,
            Hungary. Contact: <a className="underline" href="mailto:denandras@gmail.com">denandras@gmail.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">What the site collects</h2>
          <p className="mt-2">
            The public pages are static and do not set advertising cookies. If you use the contact
            form, the name, email address and message you send are used only to answer you. Hosting
            and media delivery are handled by Vercel and a self-hosted object store; their servers
            keep ordinary technical logs (IP address, browser, time of request) for operation and
            abuse prevention.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Personal automation apps</h2>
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
          <h2 className="text-xl font-semibold">Revoking access</h2>
          <p className="mt-2">
            The owner can revoke the app&rsquo;s access at any time at{" "}
            <a className="underline" href="https://myaccount.google.com/permissions">
              myaccount.google.com/permissions
            </a>
            . Revoking access removes the app&rsquo;s ability to read or change anything in the
            Google account.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Your rights</h2>
          <p className="mt-2">
            You can ask what personal data is held about you, ask for a copy, ask for correction, or
            ask for deletion by writing to the address above. Requests are answered within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Adatvédelem magyarul</h2>
          <p className="mt-2">
            Ez az oldal Dénes András személyes weboldala. A nyilvános oldalak nem használnak
            hirdetési sütiket. A kapcsolatfelvételi űrlapon küldött adatokat kizárólag a válaszadásra
            használjuk. A tulajdonos saját, privát automatizáló alkalmazása (OAuth kliens:{" "}
            <em>automation</em>) kizárólag a tulajdonos Google-fiókjához kapcsolódik, Gmail,
            Naptár, Drive és Táblázatok hozzáféréssel, a tulajdonos saját feladatainak elvégzésére.
            Az így kapott adatokat harmadik félnek nem adjuk át, hirdetésre nem használjuk, és a
            hozzáférést a fiók tulajdonosa bármikor visszavonhatja a{" "}
            <a className="underline" href="https://myaccount.google.com/permissions">
              Google fiókhozzáférések
            </a>{" "}
            oldalon. Adatkérés, helyesbítés vagy törlés: denandras@gmail.com.
          </p>
        </section>
      </div>
    </main>
  );
}
