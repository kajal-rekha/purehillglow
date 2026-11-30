import Hero from "@/components/Hero";
import Category from "@/components/Category";
import FeaturedProducts from "@/components/FeaturedProducts";
import Feature from "@/components/Feature";
import BestSeller from "@/components/BestSeller";
import NewArrivals from "@/components/NewArrivals";
import SkinConcern from "@/components/SkinConcern";
import Testimonials from "@/components/Testimonials";
import AuthenticityPromise from "@/components/AuthenticityPromise";
import HomeFaq from "@/components/HomeFaq";
import SeoHead from "@/components/shared/SeoHead";
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo";
import Head from "next/head";

const HomePage = () => {
  return (
    <>
      <Head>
        <meta
          name="google-site-verification"
          content="YmrblaT2YdaDV_4g7lztm1I-Hd1Fn10aViaj8SKLEGo"
        />
      </Head>
      <div className="w-full overflow-x-clip">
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
        <FeaturedProducts />
        <BestSeller />
        <NewArrivals />
        <SkinConcern />
        <Testimonials />
        <AuthenticityPromise />
        <HomeFaq />
      </div>
    </>
  );
};

export default HomePage;
