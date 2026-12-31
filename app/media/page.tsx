import type { Metadata } from "next";
import BottomNav from "@/components/bottom-nav";
import BrandMark from "@/components/brand-mark";
import LanguageSwitcher from "@/components/language-switcher";
import MediaGallery from "@/components/media-gallery";
import { GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { getMediaTokenSecret, getS4Config } from "@/lib/s4-config";
import { isR2, presignMediaKey, variantsPrefixFor } from "@/lib/media-public-url";
import { cookies } from "next/headers";
import { normalizeSiteLanguage, SITE_LANGUAGE_COOKIE } from "@/lib/site-language";
import { createMediaAccessToken } from "@/lib/media-access-token";

type MediaItem = {
  id: string;
  /** Intrinsic size from the S3 dimension manifest. The tile reserves this
   *  frame before the image arrives, so a masonry column never re-flows
   *  (the tiles used to be 4:3 until a client-side probe corrected them). */
  width?: number;
  height?: number;
  /** Lightbox image: a 1600 px WebP, never the multi-MB original. */
  viewUrl: string;
  /** Gallery tile: 800 px WebP (480 px on phones via `tileSrcSet`). */
  tileUrl: string;
  tileSrcSet: string;
  /** Download stays the untouched original. */
  downloadUrl: string;
  title?: string;
};

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif"]);
// Token/URL must be stable for days, not hours: Vercel caches file+thumb
// responses by FULL URL, so a drifting exp invalidates the origin on every
// render. Pin to a fixed 7-day epoch window (same scheme as rezkorut.hu).
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const mediaTokenExpiry = () => (Math.floor(Date.now() / WEEK_MS) + 2) * WEEK_MS;

export const metadata: Metadata = {
  title: "Media – András Dénes | Trombonist",
  description: "Photos and media gallery of András Dénes, Hungarian trombonist based in Budapest.",
  openGraph: {
    title: "Media – András Dénes | Trombonist",
    description: "Photos and media gallery of András Dénes, Hungarian trombonist based in Budapest.",
    url: "https://andrasdenes.com/media",
    images: [{ url: "/og-rec.jpg", width: 1200, height: 630, alt: "András Dénes – trombonist" }],
  },
};

export const dynamic = "force-dynamic";

function isImageKey(key: string) {
  const ext = key.split(".").pop()?.toLowerCase();
  return !!ext && IMAGE_EXTENSIONS.has(ext);
}

function fileExtension(key: string) {
  return key.split(".").pop()?.toLowerCase() ?? "jpg";
}

/** Written by ~/.hermes/scripts/gallery_media_index.py (ranged GET + exiftool):
 *  key -> {w, h, taken}. Missing/unreadable is not fatal. */
const DIMENSIONS_KEY = "_media-index.json";

/** Older manifests store `[w, h]`; current ones store `{w, h, taken}`. */
type ManifestEntry = { w?: number; h?: number; taken?: string } | [number, number];

function entrySize(entry: ManifestEntry | undefined) {
  if (!entry) return undefined;
  if (Array.isArray(entry)) return { w: entry[0], h: entry[1] };
  return { w: entry.w, h: entry.h };
}

async function getManifest(client: S3Client, bucket: string, prefix: string) {
  try {
    const object = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: `${prefix.replace(/\/+$/, "")}/${DIMENSIONS_KEY}` }),
    );
    const raw = await object.Body?.transformToString();
    const parsed = raw ? JSON.parse(raw) : null;
    return (parsed?.items ?? {}) as Record<string, ManifestEntry>;
  } catch {
    return {} as Record<string, ManifestEntry>;
  }
}

async function getMediaItems(): Promise<MediaItem[]> {
  const cfg = getS4Config();
  const tokenSecret = getMediaTokenSecret();
  if (!cfg || !tokenSecret) return [];

  const client = new S3Client({
    endpoint: cfg.endpoint,
    region: cfg.region,
    forcePathStyle: true,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });

  // Collect keys with LastModified so we can sort fresh-to-old
  const entries: Array<{ key: string; lastModified: number }> = [];
  let token: string | undefined;

  do {
    const list = await client.send(
      new ListObjectsV2Command({
        Bucket: cfg.bucket,
        Prefix: cfg.prefix,
        ContinuationToken: token,
        MaxKeys: 500,
      }),
    );

    for (const obj of list.Contents ?? []) {
      if (!obj.Key) continue;
      // The presigned WebP variants live in a sibling folder whose name starts
      // with the prefix (".../Present" also matches ".../Present-variants/") —
      // never list the derivatives as if they were photos.
      if (obj.Key.includes("-variants/")) continue;
      if (!isImageKey(obj.Key)) continue;
      entries.push({
        key: obj.Key,
        lastModified: obj.LastModified?.getTime() ?? 0,
      });
    }

    token = list.IsTruncated ? list.NextContinuationToken : undefined;
  } while (token);

  // Sort by lastModified descending (fresh to old)
  entries.sort((a, b) => b.lastModified - a.lastModified);

  const manifest = await getManifest(client, cfg.bucket, cfg.prefix);

  const variantsPrefix = variantsPrefixFor(cfg.prefix);

  return Promise.all(
    entries.map(async (entry, index) => {
    const ext = fileExtension(entry.key);
    const ordinal = String(index + 1).padStart(3, "0");
    const safeName = `andras-denes-media-${ordinal}.${ext}`;
    const accessToken = createMediaAccessToken(
      {
        key: entry.key,
        name: safeName,
        exp: mediaTokenExpiry(),
      },
      tokenSecret,
    );
    const encodedToken = encodeURIComponent(accessToken);

    // Views and tiles: on R2 the browser fetches the pre-built WebP variants
    // straight from the bucket (no Vercel bytes); otherwise the thumb route
    // keeps serving them. The download link always uses the original file.
    const sourceStem = (entry.key.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
    const presigned = new Map<number, string | null>();
    for (const w of [480, 800, 1600]) {
      presigned.set(w, isR2() ? await presignMediaKey(`${variantsPrefix}${sourceStem}-${w}.webp`) : null);
    }
    const thumb = (w: number) => presigned.get(w) ?? `/api/media/thumb?token=${encodedToken}&w=${w}`;
    const size = entrySize(manifest[entry.key]);
    return {
      id: `${index}`,
      width: size?.w,
      height: size?.h,
      viewUrl: thumb(1600),
      tileUrl: thumb(800),
      tileSrcSet: [480, 800, 1600].map((w) => `${thumb(w)} ${w}w`).join(", "),
      downloadUrl: `/api/media/file?token=${encodedToken}&download=1`,
    };
    }),
  );
}

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const cookieStore = await cookies();
  const { lang } = await searchParams;
  
  // URL param takes precedence, then cookie, then default
  const language = normalizeSiteLanguage(
    lang ?? cookieStore.get(SITE_LANGUAGE_COOKIE)?.value,
  );
  
  const mediaLabel = language === "hu" ? "Média" : "Media";
  const labels = language === "hu"
    ? {
        missingConfig: "Az S3 média környezeti változók nincsenek beállítva.",
        noMedia: "A beállított mappában nem találhatók médiafájlok.",
      }
    : {
        missingConfig: "S3 media environment variables are not configured. Add S4_* values in .env.local.",
        noMedia: "No media files found in the configured folder.",
      };

  const mediaItems = await getMediaItems();
  const hasConfig = !!getS4Config();

  return (
    <div className="flex min-h-screen flex-col bg-background-dark text-neutral-100">
      <header className="sticky top-0 z-50 border-b border-neutral-border bg-background-dark/80 backdrop-blur-md">
        <div className="relative flex h-16 w-full items-center justify-center px-6">
          <div className="flex items-center gap-2">
            <BrandMark />
            <h1 className="font-display text-lg font-bold tracking-tight uppercase">{mediaLabel}</h1>
          </div>
          <div className="absolute top-1/2 right-6 -translate-y-1/2">
            <LanguageSwitcher initialLanguage={language} light />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 py-8 pb-24">
        <section className="relative pt-10">
          <h2 className="pointer-events-none absolute top-10 left-1 z-0 max-w-[92%] font-display text-5xl leading-[0.85] font-bold tracking-tight text-white uppercase md:text-6xl lg:text-7xl">
            {mediaLabel}
          </h2>

          {!hasConfig ? (
            <div className="relative z-10 mt-20 rounded-xl border border-neutral-border bg-neutral-dark/40 p-5 text-sm text-neutral-300 md:mt-24">
              {labels.missingConfig}
            </div>
          ) : mediaItems.length === 0 ? (
            <div className="relative z-10 mt-20 rounded-xl border border-neutral-border bg-neutral-dark/40 p-5 text-sm text-neutral-300 md:mt-24">
              {labels.noMedia}
            </div>
          ) : <div className="mt-20 md:mt-24"><MediaGallery items={mediaItems} /></div>}
        </section>
      </main>

      <BottomNav active="media" />
    </div>
  );
}
