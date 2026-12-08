import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { getMediaTokenSecret, getS4ArtPrefix, getS4Config, getS4CvPrefix, getS4UpcomingPrefix } from "@/lib/s4-config";
import { verifyMediaAccessToken } from "@/lib/media-access-token";

/**
 * Resized view of a gallery photo.
 *
 * Tiles and the lightbox used to load the ORIGINAL file — press photos here
 * average 2.6 MB (worst 14 MB), so one gallery scroll pulled ~33 MB. This route
 * serves the same photo as a 480/800/1600 px WebP instead (~20/50/200 KB); the
 * download button keeps the untouched original through /api/media/file.
 *
 * Cache contract matches /api/media/file: the page pins token expiry to a
 * fixed 7-day window, so the URL is stable and the response is edge-cached for
 * 8 days. Requested widths snap to a small ladder so the cache and the home
 * origin cannot be flooded with arbitrary sizes.
 */

export const maxDuration = 60;

const MIN_WIDTH = 320;
const MAX_WIDTH = 2400;
const WIDTH_LADDER = [320, 480, 800, 1200, 1600, 2400];
const QUALITY = 78;

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif"]);

function snapWidth(raw: string | null) {
  const wanted = Number.parseInt(raw ?? "800", 10);
  const value = Number.isFinite(wanted) ? wanted : 800;
  const clamped = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, value));
  return WIDTH_LADDER.find((step) => step >= clamped) ?? MAX_WIDTH;
}

function isAllowedPrefixKey(key: string, prefix: string) {
  const normalizedPrefix = prefix.replace(/^\/+/, "");
  if (!normalizedPrefix) return false;
  if (normalizedPrefix.endsWith("/")) return key.startsWith(normalizedPrefix);
  return key === normalizedPrefix || key.startsWith(`${normalizedPrefix}/`);
}

function getAllowedPrefixes(primaryPrefix: string) {
  const candidates = [primaryPrefix, getS4CvPrefix(), getS4UpcomingPrefix(), getS4ArtPrefix()]
    .map((value) => value?.trim())
    .filter((value): value is string => !!value);

  return [...new Set(candidates)];
}

function isSupportedMediaKey(key: string) {
  const ext = key.split(".").pop()?.toLowerCase();
  return !!ext && IMAGE_EXTENSIONS.has(ext);
}

export async function GET(request: Request) {
  const cfg = getS4Config();
  const tokenSecret = getMediaTokenSecret();

  if (!cfg || !tokenSecret) {
    return new Response("S4 configuration missing", { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  if (!token) return new Response("Missing token", { status: 400 });

  const payload = verifyMediaAccessToken(token, tokenSecret);
  if (!payload) return new Response("Invalid or expired token", { status: 403 });

  const key = payload.key;
  const allowedPrefixes = getAllowedPrefixes(cfg.prefix);
  if (!allowedPrefixes.some((prefix) => isAllowedPrefixKey(key, prefix))) {
    return new Response("Forbidden key prefix", { status: 403 });
  }
  if (!isSupportedMediaKey(key)) {
    return new Response("Unsupported media type", { status: 400 });
  }

  const width = snapWidth(searchParams.get("w"));

  const client = new S3Client({
    endpoint: cfg.endpoint,
    region: cfg.region,
    forcePathStyle: true,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });

  try {
    const output = await client.send(
      new GetObjectCommand({ Bucket: cfg.bucket, Key: key }),
    );
    if (!output.Body) return new Response("File not found", { status: 404 });

    const source = Buffer.from(await output.Body.transformToByteArray());

    const thumb = await sharp(source, { failOn: "none" })
      .rotate() // EXIF orientation
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 4 })
      .toBuffer();

    return new Response(new Uint8Array(thumb), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(thumb.byteLength),
        "Cache-Control":
          "public, max-age=86400, s-maxage=691200, stale-while-revalidate=86400",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Failed to resize image", { status: 502 });
  }
}
