import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import IntegrationsPage from '@/components/integrations/IntegrationsPage';

export default function Integrations() {
  return (
    <Layout>
      <SEO 
        title="Integrations - AI Apply"
        description="Connect your favorite tools and services to streamline your job search and application process."
        structuredData={{
          '@type': 'WebPage',
          name: 'Integrations Marketplace',
          description: 'Third-party integrations and connections'
        }}
      />
      <IntegrationsPage />
    </Layout>
  );
}
