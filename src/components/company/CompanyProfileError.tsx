import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CompanyProfileErrorProps {
  error: string;
  onRetry: () => void;
}

export default function CompanyProfileError({ error, onRetry }: CompanyProfileErrorProps) {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Error: {error}</p>
            <Button onClick={onRetry} className="mt-4">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}