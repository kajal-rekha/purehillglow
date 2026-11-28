import { SITE_URL } from "@/lib/seo";

export async function getServerSideProps({ res }) {
  const robots = `User-agent: *
Allow: /
Allow: /products
Allow: /about
Allow: /faq
Allow: /contact
Allow: /assets/

Disallow: /adminDashboard
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /my-orders
Disallow: /profile
Disallow: /auth/

Sitemap: ${SITE_URL}/sitemap.xml
`;

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400");
  res.write(robots);
  res.end();

  return { props: {} };
}

export default function RobotsTxt() {
  return null;
}
