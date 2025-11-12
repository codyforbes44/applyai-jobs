import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Linkedin, Github, Twitter } from "lucide-react";
import { Link } from "react-router-dom";

interface Author {
  id: string;
  name: string;
  slug: string;
  bio: string;
  image_url?: string;
  job_title?: string;
  credentials: string[];
  expertise_areas: string[];
  social_profiles: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  years_experience?: number;
}

interface AuthorCardProps {
  author: Author;
  variant?: "compact" | "full";
  showLink?: boolean;
}

export const AuthorCard = ({ author, variant = "compact", showLink = true }: AuthorCardProps) => {
  const content = (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          {author.image_url && (
            <img
              src={author.image_url}
              alt={`${author.name} - ${author.job_title}`}
              className="w-20 h-20 rounded-full object-cover"
              loading="lazy"
            />
          )}
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-1">{author.name}</h3>
            {author.job_title && (
              <p className="text-sm text-muted-foreground mb-2">{author.job_title}</p>
            )}
            {author.years_experience && (
              <p className="text-sm text-muted-foreground mb-2">
                {author.years_experience}+ years experience
              </p>
            )}
          </div>
        </div>

        {variant === "full" && (
          <>
            <p className="text-sm mt-4 mb-4">{author.bio}</p>

            {author.credentials.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-2">Credentials</h4>
                <ul className="text-sm space-y-1">
                  {author.credentials.map((credential, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{credential}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {author.expertise_areas.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-2">Expertise</h4>
                <div className="flex flex-wrap gap-2">
                  {author.expertise_areas.map((area, idx) => (
                    <Badge key={idx} variant="secondary">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex gap-3 mt-4">
          {author.social_profiles.linkedin && (
            <a
              href={author.social_profiles.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary"
              aria-label={`${author.name}'s LinkedIn profile`}
            >
              <Linkedin className="w-5 h-5" />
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
              <Twitter className="w-5 h-5" />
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
              <Github className="w-5 h-5" />
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (showLink) {
    return <Link to={`/author/${author.slug}`}>{content}</Link>;
  }

  return content;
};
