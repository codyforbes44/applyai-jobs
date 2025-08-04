import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Admin = () => {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
        <Card>
          <CardHeader>
            <CardTitle>Recruitment Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Manage job postings, review applications, and configure AI interview settings.</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Admin;