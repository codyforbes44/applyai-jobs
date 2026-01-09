import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveContainer } from "@/components/ui/responsive";

interface CompanyProfileErrorProps {
  error: string;
  onRetry: () => void;
}

export default function CompanyProfileError({ error, onRetry }: CompanyProfileErrorProps) {
  return (
    <Layout>
      <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Error: {error}</p>
            <Button onClick={onRetry} className="mt-4 min-h-[44px]">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </ResponsiveContainer>
    </Layout>
  );
}
