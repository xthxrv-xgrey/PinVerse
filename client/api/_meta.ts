export interface MetaTags {
  title: string;
  description: string;
  image: string;
  url: string;
  type: "website" | "article" | "profile";
}

export interface PinPreviewData {
  title?: string | null;
  imageUrl?: string | null;
  author?: {
    name?: string | null;
    username?: string | null;
  } | null;
}

export interface ProfilePreviewData {
  name?: string | null;
  username?: string | null;
  bio?: string | null;
  avatar?: string | null;
}

export const META_START = "<!-- META:START -->";
export const META_END = "<!-- META:END -->";

export const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const isValidPinId = (value: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(value);

export const isValidUsername = (value: string): boolean =>
  /^[a-zA-Z0-9_]{3,30}$/.test(value);

export const toPreviewImage = (
  imageUrl: string | null | undefined,
  fallbackImage: string,
): string => {
  if (!imageUrl || typeof imageUrl !== "string") return fallbackImage;

  try {
    const parsed = new URL(imageUrl);
    if (
      parsed.protocol === "https:" &&
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.includes("/image/upload/")
    ) {
      return imageUrl.replace(
        "/image/upload/",
        "/image/upload/w_1200,h_630,c_fill,q_auto,f_jpg/",
      );
    }
    return fallbackImage;
  } catch {
    return fallbackImage;
  }
};

const truncate = (value: string, max = 160): string => {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 1).trimEnd()}…`;
};

export const buildPinMeta = (
  pin: PinPreviewData,
  pinId: string,
  siteOrigin: string,
  fallbackImage: string,
): MetaTags => {
  const rawTitle = (pin.title ?? "").trim();
  const authorName = (pin.author?.name ?? "").trim();
  const authorUsername = (pin.author?.username ?? "").trim();

  const title = rawTitle ? `${rawTitle} — PinVerse` : "Pin on PinVerse";
  const authorLabel = authorName
    ? authorUsername
      ? `${authorName} (@${authorUsername})`
      : authorName
    : authorUsername
      ? `@${authorUsername}`
      : "";
  const description = truncate(
    authorLabel
      ? rawTitle
        ? `Shared by ${authorLabel} on PinVerse.`
        : `Pin shared by ${authorLabel} on PinVerse.`
      : rawTitle || "Discover visual inspiration on PinVerse.",
  );

  return {
    title,
    description,
    image: toPreviewImage(pin.imageUrl, fallbackImage),
    url: `${siteOrigin}/pin/${encodeURIComponent(pinId)}`,
    type: "article",
  };
};

export const buildProfileMeta = (
  user: ProfilePreviewData,
  username: string,
  siteOrigin: string,
  fallbackImage: string,
): MetaTags => {
  const handle = (user.username ?? username).trim();
  const name = (user.name ?? handle).trim();
  const bio = (user.bio ?? "").trim();

  const title = `${name} (@${handle}) — PinVerse`;
  const description = truncate(bio || `See pins and boards by @${handle} on PinVerse.`);

  return {
    title,
    description,
    image: toPreviewImage(user.avatar, fallbackImage),
    url: `${siteOrigin}/u/${encodeURIComponent(handle)}`,
    type: "profile",
  };
};

export const injectMeta = (html: string, meta: MetaTags): string => {
  const startIdx = html.indexOf(META_START);
  const endIdx = html.indexOf(META_END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return html;
  }

  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const image = escapeHtml(meta.image);
  const url = escapeHtml(meta.url);
  const type = escapeHtml(meta.type);

  const metaBlock = [
    META_START,
    `    <meta name="description" content="${description}" />`,
    `    <meta property="og:type" content="${type}" />`,
    `    <meta property="og:site_name" content="PinVerse" />`,
    `    <meta property="og:title" content="${title}" />`,
    `    <meta property="og:description" content="${description}" />`,
    `    <meta property="og:image" content="${image}" />`,
    `    <meta property="og:url" content="${url}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${title}" />`,
    `    <meta name="twitter:description" content="${description}" />`,
    `    <meta name="twitter:image" content="${image}" />`,
    `    ${META_END}`,
  ].join("\n");

  const withMeta =
    html.slice(0, startIdx) + metaBlock + html.slice(endIdx + META_END.length);

  return withMeta.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
};
