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
import { ScrollReveal } from "@/components/shared/MotionPrimitives";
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
        <ScrollReveal direction="up" distance={32} duration={0.9}>
          <Feature />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={36} duration={0.95}>
          <Category />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={36} duration={0.95}>
          <FeaturedProducts />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={36} duration={0.95}>
          <BestSeller />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={36} duration={0.95}>
          <NewArrivals />
        </ScrollReveal>
        <ScrollReveal direction="scale" duration={1.0}>
          <SkinConcern />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={36} duration={0.95}>
          <Testimonials />
        </ScrollReveal>
        <ScrollReveal direction="scale" duration={1.0}>
          <AuthenticityPromise />
        </ScrollReveal>
        <ScrollReveal direction="up" distance={34} duration={0.95}>
          <HomeFaq />
        </ScrollReveal>
      </div>
    </>
  );
};

export default HomePage;
