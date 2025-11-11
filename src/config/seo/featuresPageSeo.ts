export const featuresPageSeo = {
  title: "Security Features - MFA, Background Checks & KBA | Apply AI",
  description: "Explore our 7-step security protocol: MFA verification, ID checks, background screening, knowledge-based authentication, anti-deepfake technology, and real-time fraud detection.",
  keywords: [
    "MFA verification",
    "background check software",
    "KBA authentication",
    "anti-deepfake technology",
    "fraud detection hiring",
    "identity verification jobs",
    "secure hiring platform"
  ],
  ogImage: "/og-image-apply-ai-v3-security.png",
  structuredData: {
    '@type': 'WebPage',
    name: 'Platform Security Features',
    description: '7-step security protocol with MFA, background checks, and fraud protection',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://applyai.jobs'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Features',
          item: 'https://applyai.jobs/features'
        }
      ]
    }
  },
  faqs: [
    {
      question: "What is MFA verification in hiring?",
      answer: "Multi-factor authentication requires candidates to verify their identity through multiple methods (email, phone, SMS code) before accessing interviews, preventing unauthorized access and identity fraud."
    },
    {
      question: "How do background checks work?",
      answer: "Our integrated background screening verifies employment history, education credentials, criminal records, and professional licenses through trusted third-party providers, ensuring candidate authenticity."
    },
    {
      question: "What is Knowledge-Based Authentication (KBA)?",
      answer: "KBA validates candidate identity by asking personal questions only the real candidate would know, based on credit history and public records, adding an extra fraud prevention layer."
    },
    {
      question: "How does anti-deepfake technology work?",
      answer: "Our AI analyzes video interviews for deepfake indicators including facial inconsistencies, audio mismatches, and behavioral anomalies, detecting synthetic media and impersonation attempts."
    },
    {
      question: "Is my data secure?",
      answer: "Yes. We use bank-level encryption (AES-256), SOC 2 compliance, secure data centers, and follow GDPR/CCPA regulations. All sensitive data is encrypted at rest and in transit."
    }
  ]
};
