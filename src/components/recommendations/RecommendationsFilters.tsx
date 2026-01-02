import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter } from 'lucide-react';
import { ResponsiveStack, ResponsiveText } from '@/components/ui/responsive';

interface RecommendationsFiltersProps {
  sortBy: string;
  filterBy: string;
  onSortChange: (value: string) => void;
  onFilterChange: (value: string) => void;
}

export const RecommendationsFilters = ({
  sortBy,
  filterBy,
  onSortChange,
  onFilterChange
}: RecommendationsFiltersProps) => {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 p-3 sm:p-4 bg-accent/20 rounded-lg mb-6 sm:mb-8">
      <ResponsiveStack
        direction={{ mobile: 'col', tabletPortrait: 'row' }}
        gap="sm"
        align="start"
        justify="between"
        className="w-full"
      >
        <ResponsiveStack direction={{ mobile: 'row' }} gap="sm" align="center" className="w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <ResponsiveText size={{ mobile: 'sm' }} weight="medium" className="shrink-0">
            Filter:
          </ResponsiveText>
          <Select value={filterBy} onValueChange={onFilterChange}>
            <SelectTrigger className="w-full sm:w-[150px] h-10 sm:h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              <SelectItem value="high_match">High Match (80%+)</SelectItem>
              <SelectItem value="bookmarked">Bookmarked</SelectItem>
              <SelectItem value="new">New (Not Viewed)</SelectItem>
              <SelectItem value="liked">Liked</SelectItem>
            </SelectContent>
          </Select>
        </ResponsiveStack>
        
        <ResponsiveStack direction={{ mobile: 'row' }} gap="sm" align="center" className="w-full sm:w-auto">
          <ResponsiveText size={{ mobile: 'sm' }} weight="medium" className="shrink-0">
            Sort by:
          </ResponsiveText>
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-full sm:w-[150px] h-10 sm:h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="match_score">Match Score</SelectItem>
              <SelectItem value="date">Date Added</SelectItem>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="location">Location</SelectItem>
            </SelectContent>
          </Select>
        </ResponsiveStack>
      </ResponsiveStack>
    </div>
  );
};
