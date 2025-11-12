import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { AuthorCard } from "@/components/seo/AuthorCard";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface Author {
  id: string;
  name: string;
  slug: string;
  bio: string;
  image_url?: string;
  job_title?: string;
  credentials: string[];
  expertise_areas: string[];
  social_profiles: any;
  years_experience?: number;
}

export default function Authors() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchAuthors();
  }, []);

  const fetchAuthors = async () => {
    try {
      const { data, error } = await supabase
        .from("authors")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (error) throw error;

      setAuthors(data || []);
    } catch (error) {
      console.error("Error fetching authors:", error);
      toast({
        title: "Error loading authors",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbs = [
    { label: "Home", url: "https://applyai.jobs" },
    { label: "Authors", url: "https://applyai.jobs/authors" }
  ];

  return (
    <>
      <SEO
        title="Expert Authors - Apply AI Security & AI Hiring Specialists"
        description="Meet the certified security experts, AI specialists, and HR technology professionals behind Apply AI's trusted content. CISSP, CEH, and SHRM certified contributors."
        keywords={["security experts", "AI specialists", "HR professionals", "CISSP certified", "hiring experts", "content authors"]}
        breadcrumbs={breadcrumbs}
        canonical="https://applyai.jobs/authors"
      />

      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Our Expert Authors</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Content created and reviewed by certified security professionals, AI specialists, 
              and HR technology experts with decades of combined experience.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {authors.map((author) => (
                <AuthorCard key={author.id} author={author} variant="full" />
              ))}
            </div>
          )}

          <div className="mt-16 text-center">
            <p className="text-muted-foreground mb-4">
              Learn more about our content standards and review process
            </p>
            <a
              href="/editorial-policy"
              className="text-primary hover:underline font-medium"
            >
              View Editorial Policy →
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
