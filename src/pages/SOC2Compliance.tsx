import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import SOC2ComplianceDashboard from "@/components/admin/SOC2ComplianceDashboard";

const SOC2Compliance = () => {
  return (
    <Layout>
      <SEO 
        title="SOC2 Compliance - AI Apply" 
        description="SOC2 compliance monitoring and reporting dashboard for security controls and audit management." 
      />
      <div className="container mx-auto py-8 px-4">
        <SOC2ComplianceDashboard />
      </div>
    </Layout>
  );
};

export default SOC2Compliance;
