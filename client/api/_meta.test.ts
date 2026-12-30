import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildPinMeta,
  buildProfileMeta,
  escapeHtml,
  injectMeta,
  isValidPinId,
  isValidUsername,
  toPreviewImage,
} from "./_meta.ts";

const SITE = "https://pinverse.in";
const FALLBACK = "https://pinverse.in/icons/icon-512.png";

const BASE_HTML = `<!doctype html>
<html>
  <head>
    <title>PinVerse — Good eye. Keep it.</title>
    <!-- META:START -->
    <meta name="description" content="Default" />
    <meta property="og:title" content="Default" />
    <!-- META:END -->
  </head>
  <body><div id="root"></div></body>
</html>`;

describe("preview meta helpers", () => {
  it("escapes HTML special characters in user-provided values", () => {
    assert.equal(
      escapeHtml(`<script>"alert('x') & y"</script>`),
      "&lt;script&gt;&quot;alert(&#39;x&#39;) &amp; y&quot;&lt;/script&gt;",
    );
  });

  it("validates pinId and username strictly", () => {
    assert.equal(isValidPinId("507f1f77bcf86cd799439011"), true);
    assert.equal(isValidPinId("not-an-id"), false);
    assert.equal(isValidPinId("../secret"), false);

    assert.equal(isValidUsername("alice_123"), true);
    assert.equal(isValidUsername("ab"), false);
    assert.equal(isValidUsername("alice/../../x"), false);
    assert.equal(isValidUsername("a".repeat(31)), false);
  });

  it("applies Cloudinary transformation for preview images and falls back otherwise", () => {
    const cloudinaryUrl =
      "https://res.cloudinary.com/demo/image/upload/v123/pinverse/sample.png";
    assert.equal(
      toPreviewImage(cloudinaryUrl, FALLBACK),
      "https://res.cloudinary.com/demo/image/upload/w_1200,h_630,c_fill,q_auto,f_jpg/v123/pinverse/sample.png",
    );
    assert.equal(toPreviewImage("https://evil.example/a.png", FALLBACK), FALLBACK);
    assert.equal(toPreviewImage("", FALLBACK), FALLBACK);
    assert.equal(toPreviewImage(null, FALLBACK), FALLBACK);
  });

  it("builds safe pin and profile meta without private fields", () => {
    const pinMeta = buildPinMeta(
      {
        title: `Sun <set> "view"`,
        imageUrl:
          "https://res.cloudinary.com/demo/image/upload/v1/pinverse/sun.jpg",
        author: { name: "Alice", username: "alice" },
      },
      "507f1f77bcf86cd799439011",
      SITE,
      FALLBACK,
    );
    assert.equal(pinMeta.url, `${SITE}/pin/507f1f77bcf86cd799439011`);
    assert.equal(pinMeta.type, "article");
    assert.ok(pinMeta.description.includes("Alice (@alice)"));

    const profileMeta = buildProfileMeta(
      { name: "Bob", username: "bob", bio: "Photographer", avatar: "" },
      "bob",
      SITE,
      FALLBACK,
    );
    assert.equal(profileMeta.url, `${SITE}/u/bob`);
    assert.equal(profileMeta.image, FALLBACK);
    assert.equal(profileMeta.type, "profile");
  });

  it("replaces meta tags without duplicating them and escapes values", () => {
    const meta = buildPinMeta(
      { title: `<img src=x onerror="1">`, imageUrl: "", author: null },
      "507f1f77bcf86cd799439011",
      SITE,
      FALLBACK,
    );
    const out = injectMeta(BASE_HTML, meta);

    assert.equal((out.match(/property="og:title"/g) ?? []).length, 1);
    assert.equal((out.match(/<title>/g) ?? []).length, 1);
    assert.ok(!out.includes(`<img src=x`));
    assert.ok(out.includes(`&lt;img src=x onerror=&quot;1&quot;&gt;`));
  });

  it("returns HTML unchanged when comment markers are missing", () => {
    const noMarkers = `<html><head><title>PinVerse</title></head><body></body></html>`;
    const meta = buildProfileMeta(
      { name: "Bob", username: "bob" },
      "bob",
      SITE,
      FALLBACK,
    );
    assert.equal(injectMeta(noMarkers, meta), noMarkers);
  });
});
