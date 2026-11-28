import { dbConnect } from "@/lib/db";
import { SITE_URL, toAbsoluteUrl } from "@/lib/seo";
import Category from "@/models/Category";
import Product from "@/models/Product";

const escapeXml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function getServerSideProps({ res }) {
  try {
    await dbConnect();
    const [products, categories] = await Promise.all([
      Product.find({})
        .select("_id name description images updatedAt")
        .sort({ updatedAt: -1 })
        .lean(),
      Category.find({}).select("_id name image updatedAt").lean(),
    ]);

    const today = new Date().toISOString();

    const staticUrls = [
      { loc: `${SITE_URL}/`, priority: "1.0", changefreq: "daily" },
      { loc: `${SITE_URL}/products`, priority: "0.95", changefreq: "daily" },
      { loc: `${SITE_URL}/about`, priority: "0.7", changefreq: "monthly" },
      { loc: `${SITE_URL}/faq`, priority: "0.7", changefreq: "monthly" },
      { loc: `${SITE_URL}/contact`, priority: "0.7", changefreq: "monthly" },
    ];

    const staticEntries = staticUrls
      .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      )
      .join("\n");

    const categoryEntries = categories
      .map((cat) => {
        const lastmod = cat.updatedAt
          ? new Date(cat.updatedAt).toISOString()
          : today;
        const catTitle = cat.name?.en || cat.name?.bn || "Category";
        const hasValidImg =
          typeof cat.image === "string" && !cat.image.startsWith("data:");
        const imgTag = hasValidImg
          ? `\n    <image:image>\n      <image:loc>${escapeXml(
              toAbsoluteUrl(cat.image)
            )}</image:loc>\n      <image:title>${escapeXml(
              `${catTitle} — Pure Hill Glow`
            )}</image:title>\n    </image:image>`
          : "";

        return `  <url>
    <loc>${escapeXml(`${SITE_URL}/products?category=${cat._id}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>${imgTag}
  </url>`;
      })
      .join("\n");

    const productEntries = products
      .map((prod) => {
        const lastmod = prod.updatedAt
          ? new Date(prod.updatedAt).toISOString()
          : today;
        const prodTitle = prod.name?.en || prod.name?.bn || "Skincare Product";
        const prodCaption = prod.description?.en || prodTitle;
        const validImages = (Array.isArray(prod.images) ? prod.images : []).filter(
          (img) => typeof img === "string" && !img.startsWith("data:")
        );

        const imageTags = validImages
          .map(
            (img) => `\n    <image:image>
      <image:loc>${escapeXml(toAbsoluteUrl(img))}</image:loc>
      <image:title>${escapeXml(prodTitle)}</image:title>
      <image:caption>${escapeXml(prodCaption.slice(0, 200))}</image:caption>
    </image:image>`
          )
          .join("");

        return `  <url>
    <loc>${escapeXml(`${SITE_URL}/products/${prod._id}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>${imageTags}
  </url>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${staticEntries}
${categoryEntries}
${productEntries}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.write(xml);
    res.end();
  } catch (error) {
    console.error("Sitemap generation error:", error);
    res.statusCode = 500;
    res.end();
  }

  return { props: {} };
}

export default function SitemapXml() {
  return null;
}
