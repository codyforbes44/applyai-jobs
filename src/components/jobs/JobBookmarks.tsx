import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JobBookmarksProps {
  jobId: string;
  className?: string;
}

const JobBookmarks = ({ jobId, className }: JobBookmarksProps) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Load bookmark status from localStorage on component mount
  useEffect(() => {
    const bookmarks = JSON.parse(localStorage.getItem('jobBookmarks') || '[]');
    setIsBookmarked(bookmarks.includes(jobId));
  }, [jobId]);

  const toggleBookmark = async () => {
    setLoading(true);
    
    try {
      const bookmarks = JSON.parse(localStorage.getItem('jobBookmarks') || '[]');
      let updatedBookmarks;

      if (isBookmarked) {
        // Remove bookmark
        updatedBookmarks = bookmarks.filter((id: string) => id !== jobId);
        toast({
          title: "Bookmark Removed",
          description: "Job removed from your bookmarks",
        });
      } else {
        // Add bookmark
        updatedBookmarks = [...bookmarks, jobId];
        toast({
          title: "Job Bookmarked",
          description: "Job added to your bookmarks",
        });
      }

      localStorage.setItem('jobBookmarks', JSON.stringify(updatedBookmarks));
      setIsBookmarked(!isBookmarked);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update bookmark",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleBookmark}
      disabled={loading}
      className={cn("p-2 min-h-[44px] min-w-[44px]", className)}
    >
      <Heart 
        className={cn(
          "h-4 w-4 transition-colors",
          isBookmarked ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-500"
        )} 
      />
    </Button>
  );
};

export default JobBookmarks;

// Hook for managing bookmarks
export const useJobBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    const savedBookmarks = JSON.parse(localStorage.getItem('jobBookmarks') || '[]');
    setBookmarks(savedBookmarks);
  }, []);

  const getBookmarkedJobs = () => bookmarks;
  
  const isBookmarked = (jobId: string) => bookmarks.includes(jobId);

  return {
    bookmarks,
    getBookmarkedJobs,
    isBookmarked
  };
};