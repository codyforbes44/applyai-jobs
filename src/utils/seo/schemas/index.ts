/**
 * Centralized Schema.org structured data generators
 * All functions return JSON-LD formatted objects
 */

export interface Organization {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  sameAs?: string[];
  contactPoint?: {
    email: string;
    contactType: string;
    availableLanguage?: string;
  };
  aggregateRating?: {
    ratingValue: string;
    reviewCount: string;
    bestRating?: string;
  };
  address?: {
    addressCountry: string;
    addressRegion?: string;
    addressLocality?: string;
  };
  foundingDate?: string;
}

export interface JobPosting {
  title: string;
  description: string;
  datePosted: string;
  validThrough?: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY' | 'INTERN';
  hiringOrganization: {
    name: string;
    sameAs?: string;
    logo?: string;
  };
  jobLocation?: {
    addressLocality?: string;
    addressRegion?: string;
    addressCountry?: string;
    remote?: boolean;
  };
  baseSalary?: {
    currency: string;
    value: {
      minValue: number;
      maxValue: number;
      unitText: string;
    };
  };
  qualifications?: string;
  responsibilities?: string;
  skills?: string;
  benefits?: string[];
  industry?: string;
  experienceRequirements?: string;
  educationRequirements?: string;
}

export interface Breadcrumb {
  label: string;
  url: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Person {
  name: string;
  url?: string;
  image?: string;
  jobTitle?: string;
  sameAs?: string[];
  description?: string;
}

export interface Article {
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author: Person;
  publisher: Organization;
  keywords?: string[];
}

export interface ImageObject {
  url: string;
  width?: number;
  height?: number;
  caption?: string;
  contentUrl?: string;
}

export interface AggregateRating {
  ratingValue: number;
  reviewCount: number;
  bestRating?: number;
  worstRating?: number;
}

export const generateOrganizationSchema = (org: Organization) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  ...org
});

export const generateJobPostingSchema = (job: JobPosting) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.datePosted,
    employmentType: job.employmentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.hiringOrganization.name,
      ...(job.hiringOrganization.sameAs && { sameAs: job.hiringOrganization.sameAs }),
      ...(job.hiringOrganization.logo && { logo: job.hiringOrganization.logo })
    }
  };

  if (job.validThrough) schema.validThrough = job.validThrough;
  if (job.qualifications) schema.qualifications = job.qualifications;
  if (job.responsibilities) schema.responsibilities = job.responsibilities;
  if (job.skills) schema.skills = job.skills;
  if (job.benefits) schema.jobBenefits = job.benefits.join(', ');
  if (job.industry) schema.industry = job.industry;
  if (job.experienceRequirements) schema.experienceRequirements = job.experienceRequirements;
  if (job.educationRequirements) schema.educationRequirements = job.educationRequirements;

  if (job.jobLocation) {
    if (job.jobLocation.remote) {
      schema.jobLocationType = 'TELECOMMUTE';
      schema.applicantLocationRequirements = {
        '@type': 'Country',
        name: job.jobLocation.addressCountry || 'US'
      };
    } else {
      schema.jobLocation = {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          ...(job.jobLocation.addressLocality && { addressLocality: job.jobLocation.addressLocality }),
          ...(job.jobLocation.addressRegion && { addressRegion: job.jobLocation.addressRegion }),
          ...(job.jobLocation.addressCountry && { addressCountry: job.jobLocation.addressCountry })
        }
      };
    }
  }

  if (job.baseSalary) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.baseSalary.currency,
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.baseSalary.value.minValue,
        maxValue: job.baseSalary.value.maxValue,
        unitText: job.baseSalary.value.unitText
      }
    };
  }

  return schema;
};

export const generateBreadcrumbSchema = (breadcrumbs: Breadcrumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: breadcrumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    item: crumb.url
  }))
});

export const generateFAQPageSchema = (faqs: FAQItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(faq => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer
    }
  }))
});

export const generatePersonSchema = (person: Person) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  ...(person.url && { url: person.url }),
  ...(person.image && { image: person.image }),
  ...(person.jobTitle && { jobTitle: person.jobTitle }),
  ...(person.sameAs && { sameAs: person.sameAs }),
  ...(person.description && { description: person.description })
});

export const generateArticleSchema = (article: Article) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.headline,
  description: article.description,
  ...(article.image && { image: article.image }),
  datePublished: article.datePublished,
  dateModified: article.dateModified || article.datePublished,
  author: generatePersonSchema(article.author),
  publisher: generateOrganizationSchema(article.publisher),
  ...(article.keywords && { keywords: article.keywords.join(', ') })
});

export const generateImageObjectSchema = (image: ImageObject) => ({
  '@context': 'https://schema.org',
  '@type': 'ImageObject',
  url: image.url,
  contentUrl: image.contentUrl || image.url,
  ...(image.width && { width: image.width }),
  ...(image.height && { height: image.height }),
  ...(image.caption && { caption: image.caption })
});

export const generateAggregateRatingSchema = (rating: AggregateRating) => ({
  '@type': 'AggregateRating',
  ratingValue: rating.ratingValue.toString(),
  reviewCount: rating.reviewCount.toString(),
  bestRating: (rating.bestRating || 5).toString(),
  worstRating: (rating.worstRating || 1).toString()
});

export const generateWebPageSchema = (props: {
  name: string;
  description: string;
  url: string;
  breadcrumbs?: Breadcrumb[];
  image?: string;
  datePublished?: string;
  dateModified?: string;
}) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: props.name,
    description: props.description,
    url: props.url
  };

  if (props.image) schema.image = props.image;
  if (props.datePublished) schema.datePublished = props.datePublished;
  if (props.dateModified) schema.dateModified = props.dateModified;
  if (props.breadcrumbs) {
    schema.breadcrumb = generateBreadcrumbSchema(props.breadcrumbs);
  }

  return schema;
};

export const generateHowToSchema = (props: {
  name: string;
  description: string;
  image?: string;
  totalTime?: string;
  steps: Array<{
    name: string;
    text: string;
    image?: string;
    url?: string;
  }>;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: props.name,
  description: props.description,
  ...(props.image && { image: props.image }),
  ...(props.totalTime && { totalTime: props.totalTime }),
  step: props.steps.map((step, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: step.name,
    text: step.text,
    ...(step.image && { image: step.image }),
    ...(step.url && { url: step.url })
  }))
});
