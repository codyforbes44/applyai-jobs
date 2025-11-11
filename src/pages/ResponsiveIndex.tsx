import React, { memo, lazy, Suspense } from 'react';
import Layout from "@/components/Layout";
import { useDeviceType } from "@/hooks/use-mobile";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";
import { homePageSeo } from "@/config/seo/homePageSeo";
import { TrustSecuritySections } from "@/components/home/sections/TrustSecuritySections";
import { FloatingElements } from "@/components/home/sections/FloatingElements";
import { SectionSkeleton } from "@/components/home/sections/SectionSkeleton";

// Lazy load below-the-fold content for better performance
const ContentSections = lazy(() => import("@/components/home/sections/ContentSections").then(m => ({ default: m.ContentSections })));
const ConversionSections = lazy(() => import("@/components/home/sections/ConversionSections").then(m => ({ default: m.ConversionSections })));

const ResponsiveIndex = memo(() => {
  const deviceType = useDeviceType();
  const { recordCustomMetric } = usePerformanceTracking();

  React.useEffect(() => {
    recordCustomMetric('home_page_load', 1);
    recordCustomMetric(`${deviceType}_view`, 1);
  }, [recordCustomMetric, deviceType]);

  return (
    <Layout>
      <SEO 
        title={homePageSeo.title}
        description={homePageSeo.description}
        keywords={homePageSeo.keywords}
        ogImage={homePageSeo.ogImage}
        structuredData={homePageSeo.structuredData}
      />
      
      <div className="min-h-screen">
        {/* Above-the-fold: Trust & Security - Eager loaded */}
        <TrustSecuritySections />
        
        {/* Below-the-fold: Content & Conversion - Lazy loaded */}
        <Suspense fallback={<SectionSkeleton />}>
          <ContentSections />
        </Suspense>
        
        <Suspense fallback={<SectionSkeleton />}>
          <ConversionSections />
        </Suspense>
        
        {/* Floating engagement tools - Eager loaded */}
        <FloatingElements />
      </div>
    </Layout>
  );
});

ResponsiveIndex.displayName = 'ResponsiveIndex';

export default ResponsiveIndex;
