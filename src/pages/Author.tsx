import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Linkedin, Github, Twitter, ArrowLeft } from "lucide-react";
import { generatePersonSchema } from "@/utils/seo/schemas";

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

export default function Author() {
  const { slug } = useParams<{ slug: string }>();
  const [author, setAuthor] = useState<Author | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (slug) {
      fetchAuthor();
    }
  }, [slug]);

  const fetchAuthor = async () => {
    try {
      const { data, error } = await supabase
        .from("authors")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .single();

      if (error) throw error;

      setAuthor(data);
    } catch (error) {
      console.error("Error fetching author:", error);
      toast({
        title: "Author not found",
        description: "This author profile may have been removed",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!author) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <h1 className="text-2xl font-bold mb-4">Author Not Found</h1>
        <Link to="/authors" className="text-primary hover:underline">
          ← Back to Authors
        </Link>
      </div>
    );
  }

  const breadcrumbs = [
    { label: "Home", url: "https://applyai.jobs" },
    { label: "Authors", url: "https://applyai.jobs/authors" },
    { label: author.name, url: `https://applyai.jobs/author/${author.slug}` }
  ];

  const personSchema = generatePersonSchema({
    name: author.name,
    jobTitle: author.job_title,
    image: author.image_url,
    url: `https://applyai.jobs/author/${author.slug}`,
    sameAs: [
      author.social_profiles.linkedin,
      author.social_profiles.twitter,
      author.social_profiles.github
    ].filter(Boolean) as string[]
  });

  return (
    <>
      <SEO
        title={`${author.name} - ${author.job_title || 'Expert Author'} at Apply AI`}
        description={author.bio}
        keywords={[author.name, ...(author.expertise_areas || []), "expert author", "security specialist"]}
        breadcrumbs={breadcrumbs}
        canonical={`https://applyai.jobs/author/${author.slug}`}
        structuredData={personSchema}
        author={{
          name: author.name,
          url: `https://applyai.jobs/author/${author.slug}`
        }}
      />

      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <Link
            to="/authors"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Authors
          </Link>

          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-8">
                {author.image_url && (
                  <img
                    src={author.image_url}
                    alt={`${author.name} - ${author.job_title}`}
                    className="w-48 h-48 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{author.name}</h1>
                  {author.job_title && (
                    <p className="text-xl text-muted-foreground mb-4">{author.job_title}</p>
                  )}
                  {author.years_experience && (
                    <p className="text-muted-foreground mb-4">
                      {author.years_experience}+ years of experience
                    </p>
                  )}

                  <div className="flex gap-3 mb-6">
                    {author.social_profiles.linkedin && (
                      <a
                        href={author.social_profiles.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary"
                        aria-label={`${author.name}'s LinkedIn profile`}
                      >
                        <Linkedin className="w-6 h-6" />
                      </a>
                    )}
                    {author.social_profiles.twitter && (
                      <a
                        href={author.social_profiles.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary"
                        aria-label={`${author.name}'s Twitter profile`}
                      >
                        <Twitter className="w-6 h-6" />
                      </a>
                    )}
                    {author.social_profiles.github && (
                      <a
                        href={author.social_profiles.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary"
                        aria-label={`${author.name}'s GitHub profile`}
                      >
                        <Github className="w-6 h-6" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-xl font-semibold mb-4">About</h2>
                <p className="text-muted-foreground leading-relaxed">{author.bio}</p>
              </div>

              {author.credentials.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-semibold mb-4">Credentials & Certifications</h2>
                  <ul className="space-y-2">
                    {author.credentials.map((credential, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="text-primary mt-1">✓</span>
                        <span>{credential}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {author.expertise_areas.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-semibold mb-4">Areas of Expertise</h2>
                  <div className="flex flex-wrap gap-2">
                    {author.expertise_areas.map((area, idx) => (
                      <Badge key={idx} variant="secondary" className="text-sm">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
