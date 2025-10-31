import { useEffect } from "react";

interface SEOProps {
  title: string;
  description?: string;
  canonical?: string;
  structuredData?: Record<string, any>;
  ogImage?: string;
  ogType?: string;
}

export function SEO({ 
  title, 
  description = "Apply AI - The most secure AI hiring platform with MFA verification, background checks, and 6-layer fraud protection. Bank-level security for verified job interviews.",
  canonical, 
  structuredData,
  ogImage = "/og-image-apply-ai-v3-security.png",
  ogType = "website"
}: SEOProps) {
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://applyai.jobs';
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;
  const pageUrl = typeof window !== 'undefined' ? window.location.href : siteUrl;
  useEffect(() => {
    // Title
    if (title) document.title = title;

    // Meta description
    const setOrUpdateMeta = (selector: string, attribute: string, value: string, attributeName = 'name') => {
      let meta = document.querySelector(selector) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attributeName, attribute);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', value);
    };

    if (description) {
      setOrUpdateMeta('meta[name="description"]', 'description', description);
    }

    // Open Graph tags
    setOrUpdateMeta('meta[property="og:title"]', 'og:title', title, 'property');
    setOrUpdateMeta('meta[property="og:description"]', 'og:description', description, 'property');
    setOrUpdateMeta('meta[property="og:image"]', 'og:image', fullOgImage, 'property');
    setOrUpdateMeta('meta[property="og:image:width"]', 'og:image:width', '1200', 'property');
    setOrUpdateMeta('meta[property="og:image:height"]', 'og:image:height', '630', 'property');
    setOrUpdateMeta('meta[property="og:image:alt"]', 'og:image:alt', 'Apply AI - Most Secure AI Hiring Platform with MFA & Fraud Protection', 'property');
    setOrUpdateMeta('meta[property="og:url"]', 'og:url', pageUrl, 'property');
    setOrUpdateMeta('meta[property="og:type"]', 'og:type', ogType, 'property');
    setOrUpdateMeta('meta[property="og:site_name"]', 'og:site_name', 'Apply AI', 'property');
    setOrUpdateMeta('meta[property="og:locale"]', 'og:locale', 'en_US', 'property');

    // Twitter Card tags
    setOrUpdateMeta('meta[name="twitter:card"]', 'twitter:card', 'summary_large_image');
    setOrUpdateMeta('meta[name="twitter:title"]', 'twitter:title', title);
    setOrUpdateMeta('meta[name="twitter:description"]', 'twitter:description', description);
    setOrUpdateMeta('meta[name="twitter:image"]', 'twitter:image', fullOgImage);

    // Canonical
    const canonicalHref = canonical || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : undefined);
    if (canonicalHref) {
      let link: HTMLLinkElement | null = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalHref);
    }

    // Structured data
    const scriptId = 'structured-data';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
    if (structuredData) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify({ '@context': 'https://schema.org', ...structuredData });
      document.head.appendChild(script);
    }
  }, [title, description, canonical, structuredData, fullOgImage, ogType, pageUrl]);

  return null;
}
