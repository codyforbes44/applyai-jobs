import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

/**
 * Loading skeleton for lazy-loaded home page sections
 * Prevents layout shift and provides visual feedback during loading
 */
export const SectionSkeleton = () => {
  return (
    <section className="py-12 sm:py-16 md:py-24">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="space-y-6 sm:space-y-8">
          {/* Title skeleton */}
          <div className="text-center space-y-4">
            <Skeleton className="h-10 sm:h-12 w-3/4 mx-auto" />
            <Skeleton className="h-5 sm:h-6 w-1/2 mx-auto" />
          </div>
          
          {/* Content grid skeleton */}
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md" className="mt-8 sm:mt-12">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-40 sm:h-48 w-full rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))}
          </ResponsiveGrid>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
