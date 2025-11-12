import { Link } from "react-router-dom";
import { generatePersonSchema } from "@/utils/seo/schemas";
import { useEffect } from "react";

interface Author {
  name: string;
  slug: string;
  job_title?: string;
  image_url?: string;
}

interface AuthorBylineProps {
  author: Author;
  publishDate?: Date;
  modifiedDate?: Date;
}

export const AuthorByline = ({ author, publishDate, modifiedDate }: AuthorBylineProps) => {
  useEffect(() => {
    // Inject Person schema for author
    const schema = generatePersonSchema({
      name: author.name,
      jobTitle: author.job_title,
      image: author.image_url,
      url: `https://applyai.jobs/author/${author.slug}`
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = `author-schema-${author.slug}`;
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById(`author-schema-${author.slug}`);
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [author]);

  return (
    <div className="flex items-center gap-3 py-4 border-y border-border">
      {author.image_url && (
        <img
          src={author.image_url}
          alt={author.name}
          className="w-12 h-12 rounded-full object-cover"
          loading="lazy"
        />
      )}
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Written by</span>
          <Link
            to={`/author/${author.slug}`}
            className="font-medium hover:text-primary transition-colors"
          >
            {author.name}
          </Link>
        </div>
        {author.job_title && (
          <p className="text-sm text-muted-foreground">{author.job_title}</p>
        )}
        {(publishDate || modifiedDate) && (
          <div className="text-xs text-muted-foreground mt-1">
            {publishDate && (
              <time dateTime={publishDate.toISOString()}>
                Published {publishDate.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </time>
            )}
            {modifiedDate && publishDate?.getTime() !== modifiedDate.getTime() && (
              <>
                {' • '}
                <time dateTime={modifiedDate.toISOString()}>
                  Updated {modifiedDate.toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </time>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
