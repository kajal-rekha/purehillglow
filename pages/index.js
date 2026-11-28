import Hero from "@/components/Hero";
import Category from "@/components/Category";
import Feature from "@/components/Feature";
import BestSeller from "@/components/BestSeller";
import NewArrivals from "@/components/NewArrivals";
import ComboOffer from "@/components/ComboOffer";
import Testimonials from "@/components/Testimonials";
import AuthenticityPromise from "@/components/AuthenticityPromise";
import SeoHead from "@/components/shared/SeoHead";
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo";

const HomePage = () => {
  return (
    <div className="w-full">
      <SeoHead
        description={DEFAULT_DESCRIPTION}
        path="/"
        image={DEFAULT_OG_IMAGE}
        imageAlt="Pure Hill Glow — Authentic Thanaka & Botanical Skincare from Bandarban"
        jsonLd={[buildOrganizationSchema(), buildWebsiteSchema()]}
      />
      <Hero />
      <Feature />
      <Category />
      <BestSeller />
      <NewArrivals />
      <ComboOffer />
      <Testimonials />
      <AuthenticityPromise />
    </div>
  );
};

export default HomePage;
