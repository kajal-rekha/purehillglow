export const SITE_NAME = "Pure Hill Glow";
export const SITE_TAGLINE = "Authentic Hill & Botanical Skincare from Bandarban";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://purehillglow.com"
).replace(/\/+$/, "");

export const DEFAULT_DESCRIPTION =
  "Shop 100% authentic Thanaka, Burmese Multani Mati, Shwe Pyi Nann, Spring Song Mali Lotion, sandalwood, and natural hill skincare from Bandarban, Bangladesh. Nationwide Cash on Delivery.";

export const DEFAULT_KEYWORDS = [
  "Pure Hill Glow",
  "Bandarban skincare",
  "authentic Thanaka Bangladesh",
  "Burmese Thanaka BD",
  "Shwe Pyi Nann Thanaka",
  "Myat Bhoon Pwint Thanakha Lotion",
  "Spring Song Mali Lotion Bangladesh",
  "Burmese Multani Mati",
  "herbal soap Bangladesh",
  "natural skincare Bandarban",
  "Myanmar skincare products Bangladesh",
  "থানাকা বাংলাদেশ",
  "বান্দরবান স্কিনকেয়ার",
  "খাঁটি পাহাড়ি প্রোডাক্ট",
].join(", ");

export const DEFAULT_OG_IMAGE = "/assets/hero-collection.jpg";
export const BRAND_LOGO_PATH = "/assets/phg-watermark-source.png";

export const toAbsoluteUrl = (pathOrUrl = "") => {
  if (!pathOrUrl) return `${SITE_URL}${DEFAULT_OG_IMAGE}`;
  if (pathOrUrl.startsWith("data:")) return `${SITE_URL}${DEFAULT_OG_IMAGE}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
};

export const buildOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Store",
  name: SITE_NAME,
  alternateName: "পিওর হিল গ্লো",
  url: SITE_URL,
  logo: toAbsoluteUrl(BRAND_LOGO_PATH),
  image: toAbsoluteUrl(DEFAULT_OG_IMAGE),
  description: DEFAULT_DESCRIPTION,
  telephone: "+8801762144200",
  email: "purehillglow@gmail.com",
  priceRange: "৳৳",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Bandarban Sadar",
    addressLocality: "Bandarban",
    addressRegion: "Chattogram",
    addressCountry: "BD",
  },
  areaServed: {
    "@type": "Country",
    name: "Bangladesh",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "09:00",
      closes: "22:00",
    },
  ],
});

export const buildWebsiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
});

export const buildBreadcrumbSchema = (items = []) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    name: item.name,
    item: toAbsoluteUrl(item.path),
  })),
});

export const buildProductSchema = (product) => {
  if (!product) return null;
  const nameEn = product.name?.en || product.name?.bn || "Natural Skincare Product";
  const descEn =
    product.description?.en || product.description?.bn || DEFAULT_DESCRIPTION;
  const images = (Array.isArray(product.images) ? product.images : [])
    .filter((img) => typeof img === "string" && !img.startsWith("data:"))
    .map((img) => toAbsoluteUrl(img));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: nameEn,
    description: descEn,
    sku: String(product._id || ""),
    image: images.length > 0 ? images : [toAbsoluteUrl(DEFAULT_OG_IMAGE)],
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category:
      product.category_id?.name?.en ||
      product.subcategory_id?.name?.en ||
      "Natural Skincare",
    countryOfOrigin: product.origin?.en || "Myanmar",
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product._id}`,
      priceCurrency: "BDT",
      price: Number(product.price || 0),
      availability:
        Number(product.stock || 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
};

export const buildFaqSchema = (faqItems = []) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.qEn,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.aEn,
    },
  })),
});
