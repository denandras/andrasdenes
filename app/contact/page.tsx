import type { Metadata } from "next";
import { cookies } from "next/headers";
import ContactPageClient from "@/components/contact-page-client";
import { normalizeSiteLanguage, SITE_LANGUAGE_COOKIE } from "@/lib/site-language";

export const metadata: Metadata = {
  title: "Contact – András Dénes | Trombonist",
  description: "Get in touch with András Dénes — Hungarian trombonist based in Budapest. Booking inquiries, concert engagements, and collaborations welcome.",
  openGraph: {
    title: "Contact – András Dénes | Trombonist",
    description: "Get in touch with András Dénes — booking inquiries and concert engagements welcome.",
    url: "https://andrasdenes.com/contact",
    images: [{ url: "/og-rec.jpg", width: 1200, height: 630, alt: "András Dénes – trombonist" }],
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const cookieStore = await cookies();
  const { lang } = await searchParams;
  
  // URL param takes precedence, then cookie, then default
  const initialLanguage = normalizeSiteLanguage(
    lang ?? cookieStore.get(SITE_LANGUAGE_COOKIE)?.value,
  );

  return <ContactPageClient initialLanguage={initialLanguage} />;
}
