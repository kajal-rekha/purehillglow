import ProductsCatalog from "@/components/ProductsCatalog";
import SeoHead from "@/components/shared/SeoHead";
import { buildBreadcrumbSchema } from "@/lib/seo";

const ProductsPage = () => (
  <>
    <SeoHead
      title="Shop All Natural Skincare & Authentic Thanaka"
      description="Browse 100% authentic Thanaka, Shwe Pyi Nann, Myat Bhoon Pwint, Spring Song Mali Lotion, Burmese Multani Mati, and herbal soaps from Bandarban with Cash on Delivery across Bangladesh."
      path="/products"
      jsonLd={buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
      ])}
    />
    <ProductsCatalog />
  </>
);

export default ProductsPage;
