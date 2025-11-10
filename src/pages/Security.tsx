import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { SecurityDashboard } from "@/components/admin/SecurityDashboard";

const Security = () => {
  return (
    <Layout>
      <SEO 
        title="Security Dashboard - Apply AI" 
        description="Monitor security metrics, events, and run security scans."
      />
      <div className="container mx-auto py-8 px-4">
        <SecurityDashboard />
      </div>
    </Layout>
  );
};

export default Security;