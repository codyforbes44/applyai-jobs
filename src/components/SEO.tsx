import { useEffect } from "react";
import type { Breadcrumb, FAQItem } from "@/utils/seo/schemas";
import { generateBreadcrumbSchema, generateFAQPageSchema } from "@/utils/seo/schemas";

interface SEOProps {
  title: string;
  description?: string;
  canonical?: string;
  structuredData?: Record<string, any>;
  ogImage?: string;
  ogType?: string;
  keywords?: string[];
  author?: {
    name: string;
    url?: string;
  };
  publishDate?: string;
  modifiedDate?: string;
  breadcrumbs?: Breadcrumb[];
  faqs?: FAQItem[];
  noindex?: boolean;
  nofollow?: boolean;
}

export function SEO({ 
  title, 
  description = "Apply AI - The most secure AI hiring platform with MFA verification, background checks, and 6-layer fraud protection. Bank-level security for verified job interviews.",
  canonical, 
  structuredData,
  ogImage = "/og-image-apply-ai-v3-security.png",
  ogType = "website",
  keywords = [],
  author,
  publishDate,
  modifiedDate,
  breadcrumbs,
  faqs,
  noindex = false,
  nofollow = false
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

    // Keywords
    if (keywords.length > 0) {
      setOrUpdateMeta('meta[name="keywords"]', 'keywords', keywords.join(', '));
    }

    // Author
    if (author) {
      setOrUpdateMeta('meta[name="author"]', 'author', author.name);
      if (author.url) {
        setOrUpdateMeta('link[rel="author"]', 'author', author.url, 'href');
      }
    }

    // Publish dates
    if (publishDate) {
      setOrUpdateMeta('meta[property="article:published_time"]', 'article:published_time', publishDate, 'property');
    }
    if (modifiedDate) {
      setOrUpdateMeta('meta[property="article:modified_time"]', 'article:modified_time', modifiedDate, 'property');
    }

    // Robots meta
    if (noindex || nofollow) {
      const robotsContent = [
        noindex ? 'noindex' : 'index',
        nofollow ? 'nofollow' : 'follow'
      ].join(', ');
      setOrUpdateMeta('meta[name="robots"]', 'robots', robotsContent);
    }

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

    // Structured data - main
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

    // Breadcrumb structured data
    if (breadcrumbs && breadcrumbs.length > 0) {
      const breadcrumbScriptId = 'breadcrumb-schema';
      const existingBreadcrumb = document.getElementById(breadcrumbScriptId);
      if (existingBreadcrumb) existingBreadcrumb.remove();
      
      const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs);
      const breadcrumbScript = document.createElement('script');
      breadcrumbScript.id = breadcrumbScriptId;
      breadcrumbScript.type = 'application/ld+json';
      breadcrumbScript.text = JSON.stringify(breadcrumbSchema);
      document.head.appendChild(breadcrumbScript);
    }

    // FAQ structured data
    if (faqs && faqs.length > 0) {
      const faqScriptId = 'faq-schema';
      const existingFAQ = document.getElementById(faqScriptId);
      if (existingFAQ) existingFAQ.remove();
      
      const faqSchema = generateFAQPageSchema(faqs);
      const faqScript = document.createElement('script');
      faqScript.id = faqScriptId;
      faqScript.type = 'application/ld+json';
      faqScript.text = JSON.stringify(faqSchema);
      document.head.appendChild(faqScript);
    }
  }, [title, description, canonical, structuredData, fullOgImage, ogType, pageUrl, keywords, author, publishDate, modifiedDate, breadcrumbs, faqs, noindex, nofollow]);

  return null;
}
