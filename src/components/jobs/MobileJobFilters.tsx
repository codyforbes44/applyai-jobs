import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Search, MapPin, Briefcase, DollarSign, Filter, X, SlidersHorizontal } from 'lucide-react';
import { JobFilters } from './JobFilters';

interface MobileJobFiltersProps {
  filters: JobFilters;
  onFiltersChange: (filters: JobFilters) => void;
  onClearFilters: () => void;
  totalResults: number;
}

export const MobileJobFilters = ({ filters, onFiltersChange, onClearFilters, totalResults }: MobileJobFiltersProps) => {
  const [salaryRange, setSalaryRange] = useState([filters.salaryMin / 1000, filters.salaryMax / 1000]);
  const [isOpen, setIsOpen] = useState(false);

  const handleFilterChange = (key: keyof JobFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleSalaryChange = (values: number[]) => {
    setSalaryRange(values);
    onFiltersChange({
      ...filters,
      salaryMin: values[0] * 1000,
      salaryMax: values[1] * 1000
    });
  };

  const activeFiltersCount = [
    filters.search,
    filters.location,
    filters.jobType !== 'all',
    filters.salaryMin > 0 || filters.salaryMax < 200000
  ].filter(Boolean).length;

  return (
    <div className="flex items-center gap-3 p-4 bg-background border-b">
      {/* Quick Search */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search jobs..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="pl-10 h-10"
        />
      </div>

      {/* Filters Button */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="relative">
            <SlidersHorizontal className="h-4 w-4 mr-1" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader className="mb-6">
            <SheetTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Jobs
              </span>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {totalResults} jobs
                </Badge>
                {activeFiltersCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={onClearFilters}>
                    <X className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-6 overflow-y-auto">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="mobile-search">Search Jobs</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="mobile-search"
                  placeholder="Job title, keywords, company..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="mobile-location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="mobile-location"
                  placeholder="City, state, or remote..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Job Type */}
            <div className="space-y-2">
              <Label>Job Type</Label>
              <Select value={filters.jobType} onValueChange={(value) => handleFilterChange('jobType', value)}>
                <SelectTrigger>
                  <Briefcase className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All job types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="freelance">Freelance</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort */}
            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={`${filters.sortBy}_${filters.sortOrder}`} onValueChange={(value) => {
                const [sortBy, sortOrder] = value.split('_');
                handleFilterChange('sortBy', sortBy);
                handleFilterChange('sortOrder', sortOrder as 'asc' | 'desc');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at_desc">Newest First</SelectItem>
                  <SelectItem value="created_at_asc">Oldest First</SelectItem>
                  <SelectItem value="title_asc">Title A-Z</SelectItem>
                  <SelectItem value="title_desc">Title Z-A</SelectItem>
                  <SelectItem value="company_asc">Company A-Z</SelectItem>
                  <SelectItem value="application_count_desc">Most Popular</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Salary Range */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Salary Range: ${salaryRange[0]}k - ${salaryRange[1]}k
              </Label>
              <Slider
                value={salaryRange}
                onValueChange={handleSalaryChange}
                min={0}
                max={200}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>$0k</span>
                <span>$200k+</span>
              </div>
            </div>

            {/* Apply Button */}
            <Button onClick={() => setIsOpen(false)} className="w-full mt-6">
              Show {totalResults} Jobs
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};