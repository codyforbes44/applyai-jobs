import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import SIGINTManager from "@/components/admin/SIGINTManager";

export default function SIGINTPage() {
  return (
    <Layout>
      <SEO 
        title="SIGINT Collection & Analysis"
        description="Ingest and analyze signals intelligence with secure, role-based access."
        canonical="/sigint"
      />
      <SIGINTManager />
    </Layout>
  );
}