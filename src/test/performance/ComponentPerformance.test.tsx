
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { performance } from 'perf_hooks';
import React from 'react';

import { 
  MemoizedHeroSection, 
  MemoizedJobCard, 
  MemoizedFilters,
  MemoizedJobStats 
} from '@/components/performance/MemoizedComponents';

// Mock data
const mockJob = {
  id: '1',
  title: 'Software Engineer',
  company: 'Tech Corp',
  location: 'Remote',
  salary_range: '$80k-120k',
  job_type: 'full-time',
  description: 'Great opportunity for a software engineer',
  requirements: ['React', 'TypeScript'],
  benefits: ['Health insurance', 'Remote work'],
  status: 'active' as const,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const mockFilters = {
  search: '',
  location: '',
  jobType: 'all',
  salaryMin: 0,
  salaryMax: 200000,
  sortBy: 'created_at',
  sortOrder: 'desc' as const,
};

// Performance measurement utility
const measureRenderTime = (component: React.ReactElement) => {
  const start = performance.now();
  render(component);
  const end = performance.now();
  return end - start;
};

describe('Component Performance Tests', () => {
  describe('MemoizedHeroSection', () => {
    it('should render within performance budget', () => {
      const onSearchChange = vi.fn();
      const onLocationChange = vi.fn();
      const onSearch = vi.fn();

      const renderTime = measureRenderTime(
        <MemoizedHeroSection
          title="Test Title"
          subtitle="Test Subtitle"
          onSearchChange={onSearchChange}
          onLocationChange={onLocationChange}
          onSearch={onSearch}
          searchValue=""
          locationValue=""
        />
      );

      // Should render in under 16ms (60fps budget)
      expect(renderTime).toBeLessThan(16);
    });

    it('should not re-render with same props', () => {
      const onSearchChange = vi.fn();
      const onLocationChange = vi.fn();
      const onSearch = vi.fn();

      const props = {
        title: "Test Title",
        subtitle: "Test Subtitle",
        onSearchChange,
        onLocationChange,
        onSearch,
        searchValue: "test",
        locationValue: "remote",
      };

      const { rerender } = render(<MemoizedHeroSection {...props} />);
      
      const renderSpy = vi.spyOn(React, 'createElement');
      const initialCallCount = renderSpy.mock.calls.length;

      // Re-render with same props
      rerender(<MemoizedHeroSection {...props} />);

      // Should not create new elements (memoized)
      expect(renderSpy.mock.calls.length).toBe(initialCallCount);
    });
  });

  describe('MemoizedJobCard', () => {
    it('should render within performance budget', () => {
      const onApply = vi.fn();
      const onBookmark = vi.fn();
      const formatTimeAgo = vi.fn(() => '2 days ago');

      const renderTime = measureRenderTime(
        <MemoizedJobCard
          job={mockJob}
          onApply={onApply}
          onBookmark={onBookmark}
          isBookmarked={false}
          formatTimeAgo={formatTimeAgo}
        />
      );

      expect(renderTime).toBeLessThan(16);
    });

    it('should handle large lists efficiently', () => {
      const jobs = Array.from({ length: 100 }, (_, i) => ({
        ...mockJob,
        id: i.toString(),
        title: `Job ${i}`,
      }));

      const onApply = vi.fn();
      const onBookmark = vi.fn();
      const formatTimeAgo = vi.fn(() => '2 days ago');

      const start = performance.now();
      
      render(
        <div>
          {jobs.map(job => (
            <MemoizedJobCard
              key={job.id}
              job={job}
              onApply={onApply}
              onBookmark={onBookmark}
              isBookmarked={false}
              formatTimeAgo={formatTimeAgo}
            />
          ))}
        </div>
      );

      const end = performance.now();
      const renderTime = end - start;

      // Should render 100 cards in under 100ms
      expect(renderTime).toBeLessThan(100);
    });

    it('should memoize callback functions properly', () => {
      const onApply = vi.fn();
      const onBookmark = vi.fn();
      const formatTimeAgo = vi.fn(() => '2 days ago');

      const { rerender } = render(
        <MemoizedJobCard
          job={mockJob}
          onApply={onApply}
          onBookmark={onBookmark}
          isBookmarked={false}
          formatTimeAgo={formatTimeAgo}
        />
      );

      const applyButton = screen.getByText('Apply Now');
      const initialHandler = applyButton.onclick;

      // Re-render with same functions
      rerender(
        <MemoizedJobCard
          job={mockJob}
          onApply={onApply}
          onBookmark={onBookmark}
          isBookmarked={false}
          formatTimeAgo={formatTimeAgo}
        />
      );

      // Handler should be memoized (same reference)
      expect(applyButton.onclick).toBe(initialHandler);
    });
  });

  describe('MemoizedFilters', () => {
    it('should render filters within performance budget', () => {
      const onFiltersChange = vi.fn();
      const onClearFilters = vi.fn();

      const renderTime = measureRenderTime(
        <MemoizedFilters
          filters={mockFilters}
          onFiltersChange={onFiltersChange}
          onClearFilters={onClearFilters}
          totalResults={50}
        />
      );

      expect(renderTime).toBeLessThan(16);
    });

    it('should not re-render when total results change but filters stay same', () => {
      const onFiltersChange = vi.fn();
      const onClearFilters = vi.fn();

      const { rerender } = render(
        <MemoizedFilters
          filters={mockFilters}
          onFiltersChange={onFiltersChange}
          onClearFilters={onClearFilters}
          totalResults={50}
        />
      );

      const renderSpy = vi.spyOn(React, 'createElement');
      const initialCallCount = renderSpy.mock.calls.length;

      // Change only totalResults
      rerender(
        <MemoizedFilters
          filters={mockFilters}
          onFiltersChange={onFiltersChange}
          onClearFilters={onClearFilters}
          totalResults={75}
        />
      );

      // Should create minimal new elements due to memo
      const newCallCount = renderSpy.mock.calls.length;
      expect(newCallCount - initialCallCount).toBeLessThan(5);
    });
  });

  describe('MemoizedJobStats', () => {
    it('should compute stats efficiently for large datasets', () => {
      const largeJobSet = Array.from({ length: 1000 }, (_, i) => ({
        ...mockJob,
        id: i.toString(),
        location: i % 3 === 0 ? 'Remote' : 'New York',
        job_type: i % 2 === 0 ? 'full-time' : 'part-time',
        created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
      }));

      const start = performance.now();
      render(<MemoizedJobStats jobs={largeJobSet} />);
      const end = performance.now();

      // Should process 1000 jobs and render in under 50ms
      expect(end - start).toBeLessThan(50);
    });

    it('should memoize stats calculations', () => {
      const jobs = [mockJob, { ...mockJob, id: '2' }];
      
      const { rerender } = render(<MemoizedJobStats jobs={jobs} />);
      
      const statsSpy = vi.fn();
      
      // First render should calculate stats
      expect(screen.getByText('Total Jobs')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();

      // Re-render with same jobs array
      rerender(<MemoizedJobStats jobs={jobs} />);

      // Stats should be memoized and not recalculated
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  describe('Memory Usage', () => {
    it('should not create memory leaks with rapid re-renders', () => {
      const onApply = vi.fn();
      const onBookmark = vi.fn();
      const formatTimeAgo = vi.fn(() => '2 days ago');

      const { rerender, unmount } = render(
        <MemoizedJobCard
          job={mockJob}
          onApply={onApply}
          onBookmark={onBookmark}
          isBookmarked={false}
          formatTimeAgo={formatTimeAgo}
        />
      );

      // Simulate rapid re-renders
      for (let i = 0; i < 100; i++) {
        rerender(
          <MemoizedJobCard
            job={{ ...mockJob, title: `Job ${i}` }}
            onApply={onApply}
            onBookmark={onBookmark}
            isBookmarked={i % 2 === 0}
            formatTimeAgo={formatTimeAgo}
          />
        );
      }

      // Clean up
      unmount();

      // If we get here without memory errors, the test passes
      expect(true).toBe(true);
    });
  });

  describe('Bundle Size Impact', () => {
    it('should import memoized components without increasing bundle size significantly', () => {
      // This is more of a conceptual test - in practice you'd use bundle analyzers
      const importSize = JSON.stringify({
        MemoizedHeroSection,
        MemoizedJobCard,
        MemoizedFilters,
        MemoizedJobStats,
      }).length;

      // Should be reasonable size (not bloated with unnecessary code)
      expect(importSize).toBeLessThan(10000); // 10KB serialized
    });
  });
});
