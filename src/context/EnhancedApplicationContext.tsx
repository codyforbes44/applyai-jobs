import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import { useAdvancedCaching } from '@/hooks/useAdvancedCaching';
import { usePerformanceTracking } from '@/hooks/usePerformanceMonitoring';

// Enhanced state interfaces
interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  role: 'candidate' | 'employer' | 'admin';
  preferences?: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    emailUpdates: boolean;
    language: string;
  };
  profile?: {
    skills: string[];
    experience: string;
    location: string;
    salary_expectations?: {
      min: number;
      max: number;
      currency: string;
    };
  };
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: 'active' | 'paused' | 'closed';
  created_at: string;
  updated_at: string;
  application_count?: number;
  ai_match_score?: number;
  bookmark_count?: number;
}

interface UIState {
  sidebarCollapsed: boolean;
  currentView: 'list' | 'grid' | 'card';
  filtersPanelOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: {
    enabled: boolean;
    position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
}

interface SearchState {
  query: string;
  filters: {
    location: string;
    jobType: string;
    salaryRange: [number, number];
    experience: string;
    remote: boolean;
  };
  results: Job[];
  totalResults: number;
  currentPage: number;
  hasNextPage: boolean;
  isLoading: boolean;
}

interface PerformanceMetrics {
  pageLoadTime: number;
  apiResponseTimes: Record<string, number>;
  errorRates: Record<string, number>;
  userInteractions: Array<{
    type: string;
    timestamp: number;
    data?: any;
  }>;
}

interface EnhancedApplicationState {
  user: User | null;
  jobs: Job[];
  bookmarks: Set<string>;
  recommendations: Job[];
  search: SearchState;
  ui: UIState;
  cache: {
    keys: string[];
    lastCleared: number;
    hitRate: number;
  };
  loading: {
    global: boolean;
    jobs: boolean;
    user: boolean;
    search: boolean;
  };
  errors: {
    global: string | null;
    jobs: string | null;
    user: string | null;
    search: string | null;
  };
  performance: PerformanceMetrics;
  offline: boolean;
  lastSync: number;
}

// Enhanced action types
type EnhancedApplicationAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'UPDATE_USER_PREFERENCES'; payload: Partial<User['preferences']> }
  | { type: 'UPDATE_USER_PROFILE'; payload: Partial<User['profile']> }
  | { type: 'SET_JOBS'; payload: Job[] }
  | { type: 'ADD_JOB'; payload: Job }
  | { type: 'UPDATE_JOB'; payload: { id: string; updates: Partial<Job> } }
  | { type: 'REMOVE_JOB'; payload: string }
  | { type: 'TOGGLE_BOOKMARK'; payload: string }
  | { type: 'SET_BOOKMARKS'; payload: string[] }
  | { type: 'SET_RECOMMENDATIONS'; payload: Job[] }
  | { type: 'UPDATE_SEARCH'; payload: Partial<SearchState> }
  | { type: 'CLEAR_SEARCH' }
  | { type: 'SET_UI'; payload: Partial<UIState> }
  | { type: 'SET_LOADING'; payload: { key: keyof EnhancedApplicationState['loading']; value: boolean } }
  | { type: 'SET_ERROR'; payload: { key: keyof EnhancedApplicationState['errors']; value: string | null } }
  | { type: 'UPDATE_CACHE_STATS'; payload: Partial<EnhancedApplicationState['cache']> }
  | { type: 'UPDATE_PERFORMANCE'; payload: Partial<PerformanceMetrics> }
  | { type: 'SET_OFFLINE'; payload: boolean }
  | { type: 'UPDATE_LAST_SYNC' }
  | { type: 'RESET_STATE' };

// Initial state
const initialState: EnhancedApplicationState = {
  user: null,
  jobs: [],
  bookmarks: new Set(),
  recommendations: [],
  search: {
    query: '',
    filters: {
      location: '',
      jobType: '',
      salaryRange: [0, 200000],
      experience: '',
      remote: false,
    },
    results: [],
    totalResults: 0,
    currentPage: 1,
    hasNextPage: false,
    isLoading: false,
  },
  ui: {
    sidebarCollapsed: false,
    currentView: 'list',
    filtersPanelOpen: false,
    theme: 'system',
    language: 'en',
    notifications: {
      enabled: true,
      position: 'top-right',
    },
    accessibility: {
      reducedMotion: false,
      highContrast: false,
      fontSize: 'medium',
    },
  },
  cache: {
    keys: [],
    lastCleared: Date.now(),
    hitRate: 0,
  },
  loading: {
    global: false,
    jobs: false,
    user: false,
    search: false,
  },
  errors: {
    global: null,
    jobs: null,
    user: null,
    search: null,
  },
  performance: {
    pageLoadTime: 0,
    apiResponseTimes: {},
    errorRates: {},
    userInteractions: [],
  },
  offline: false,
  lastSync: Date.now(),
};

// Enhanced reducer with performance optimizations
const enhancedApplicationReducer = (
  state: EnhancedApplicationState,
  action: EnhancedApplicationAction
): EnhancedApplicationState => {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        loading: { ...state.loading, user: false },
        errors: { ...state.errors, user: null },
      };

    case 'UPDATE_USER_PREFERENCES':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          preferences: { ...state.user.preferences, ...action.payload },
        },
      };

    case 'UPDATE_USER_PROFILE':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          profile: { ...state.user.profile, ...action.payload },
        },
      };

    case 'SET_JOBS':
      return {
        ...state,
        jobs: action.payload,
        loading: { ...state.loading, jobs: false },
        errors: { ...state.errors, jobs: null },
      };

    case 'ADD_JOB':
      return {
        ...state,
        jobs: [action.payload, ...state.jobs],
      };

    case 'UPDATE_JOB':
      return {
        ...state,
        jobs: state.jobs.map(job =>
          job.id === action.payload.id
            ? { ...job, ...action.payload.updates }
            : job
        ),
      };

    case 'REMOVE_JOB':
      return {
        ...state,
        jobs: state.jobs.filter(job => job.id !== action.payload),
        bookmarks: new Set([...state.bookmarks].filter(id => id !== action.payload)),
      };

    case 'TOGGLE_BOOKMARK':
      const newBookmarks = new Set(state.bookmarks);
      if (newBookmarks.has(action.payload)) {
        newBookmarks.delete(action.payload);
      } else {
        newBookmarks.add(action.payload);
      }
      return {
        ...state,
        bookmarks: newBookmarks,
      };

    case 'SET_BOOKMARKS':
      return {
        ...state,
        bookmarks: new Set(action.payload),
      };

    case 'SET_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: action.payload,
      };

    case 'UPDATE_SEARCH':
      return {
        ...state,
        search: { ...state.search, ...action.payload },
      };

    case 'CLEAR_SEARCH':
      return {
        ...state,
        search: {
          ...initialState.search,
          filters: state.search.filters, // Keep filters
        },
      };

    case 'SET_UI':
      return {
        ...state,
        ui: { ...state.ui, ...action.payload },
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };

    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.payload.key]: action.payload.value },
      };

    case 'UPDATE_CACHE_STATS':
      return {
        ...state,
        cache: { ...state.cache, ...action.payload },
      };

    case 'UPDATE_PERFORMANCE':
      return {
        ...state,
        performance: { ...state.performance, ...action.payload },
      };

    case 'SET_OFFLINE':
      return {
        ...state,
        offline: action.payload,
      };

    case 'UPDATE_LAST_SYNC':
      return {
        ...state,
        lastSync: Date.now(),
      };

    case 'RESET_STATE':
      return {
        ...initialState,
        ui: state.ui, // Preserve UI preferences
      };

    default:
      return state;
  }
};

// Context
const EnhancedApplicationContext = createContext<{
  state: EnhancedApplicationState;
  actions: any;
} | undefined>(undefined);

// Provider component
interface EnhancedApplicationProviderProps {
  children: ReactNode;
}

export function EnhancedApplicationProvider({ children }: EnhancedApplicationProviderProps) {
  const [state, dispatch] = useReducer(enhancedApplicationReducer, initialState);
  const { cacheData, invalidateCache, getCacheMetrics } = useAdvancedCaching('app');
  const { measureAsync, recordCustomMetric } = usePerformanceTracking();

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_OFFLINE', payload: false });
    const handleOffline = () => dispatch({ type: 'SET_OFFLINE', payload: true });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cache metrics monitoring
  useEffect(() => {
    const updateCacheMetrics = () => {
      const metrics = getCacheMetrics();
      dispatch({
        type: 'UPDATE_CACHE_STATS',
        payload: {
          hitRate: metrics.hitRate,
          keys: metrics.entries.map(e => e.key),
        },
      });
    };

    const interval = setInterval(updateCacheMetrics, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [getCacheMetrics]);

  // Enhanced actions with performance tracking
  const actions = {
    // User actions
    setUser: useCallback((user: User | null) => {
      dispatch({ type: 'SET_USER', payload: user });
      recordCustomMetric('user_set', 1);
    }, [recordCustomMetric]),

    updateUserPreferences: useCallback(async (preferences: Partial<User['preferences']>) => {
      return measureAsync(
        async () => {
          dispatch({ type: 'UPDATE_USER_PREFERENCES', payload: preferences });
          // Persist to cache
          if (state.user) {
            await cacheData(
              `user-preferences-${state.user.id}`,
              async () => preferences,
              'network-first',
              { ttl: 24 * 60 * 60 * 1000 } // 24 hours
            );
          }
        },
        'update_user_preferences'
      );
    }, [measureAsync, cacheData, state.user]),

    // Job actions
    setJobs: useCallback((jobs: Job[]) => {
      dispatch({ type: 'SET_JOBS', payload: jobs });
      recordCustomMetric('jobs_loaded', jobs.length);
    }, [recordCustomMetric]),

    addJob: useCallback((job: Job) => {
      dispatch({ type: 'ADD_JOB', payload: job });
      invalidateCache(undefined, 'jobs');
    }, [invalidateCache]),

    updateJob: useCallback((id: string, updates: Partial<Job>) => {
      dispatch({ type: 'UPDATE_JOB', payload: { id, updates } });
      invalidateCache(`job-${id}`);
    }, [invalidateCache]),

    // Bookmark actions
    toggleBookmark: useCallback(async (jobId: string) => {
      return measureAsync(
        async () => {
          dispatch({ type: 'TOGGLE_BOOKMARK', payload: jobId });
          
          // Persist bookmarks
          const newBookmarks = new Set(state.bookmarks);
          if (newBookmarks.has(jobId)) {
            newBookmarks.delete(jobId);
          } else {
            newBookmarks.add(jobId);
          }
          
          if (state.user) {
            await cacheData(
              `bookmarks-${state.user.id}`,
              async () => Array.from(newBookmarks),
              'network-first'
            );
          }
        },
        'toggle_bookmark'
      );
    }, [measureAsync, cacheData, state.bookmarks, state.user]),

    // Search actions
    updateSearch: useCallback((searchUpdate: Partial<SearchState>) => {
      dispatch({ type: 'UPDATE_SEARCH', payload: searchUpdate });
      recordCustomMetric('search_updated', 1);
    }, [recordCustomMetric]),

    clearSearch: useCallback(() => {
      dispatch({ type: 'CLEAR_SEARCH' });
      invalidateCache(undefined, 'search');
    }, [invalidateCache]),

    // UI actions
    setUI: useCallback((uiUpdate: Partial<UIState>) => {
      dispatch({ type: 'SET_UI', payload: uiUpdate });
      
      // Persist UI preferences
      cacheData(
        'ui-preferences',
        async () => ({ ...state.ui, ...uiUpdate }),
        'cache-first',
        { ttl: 7 * 24 * 60 * 60 * 1000 } // 7 days
      );
    }, [cacheData, state.ui]),

    // Loading and error actions
    setLoading: useCallback((key: keyof EnhancedApplicationState['loading'], value: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: { key, value } });
    }, []),

    setError: useCallback((key: keyof EnhancedApplicationState['errors'], value: string | null) => {
      dispatch({ type: 'SET_ERROR', payload: { key, value } });
      if (value) {
        recordCustomMetric('error_occurred', 1, { errorType: key });
      }
    }, [recordCustomMetric]),

    // Cache actions
    clearCache: useCallback(() => {
      invalidateCache();
      dispatch({ 
        type: 'UPDATE_CACHE_STATS', 
        payload: { lastCleared: Date.now(), keys: [] } 
      });
    }, [invalidateCache]),

    // Performance actions
    updatePerformance: useCallback((perfUpdate: Partial<PerformanceMetrics>) => {
      dispatch({ type: 'UPDATE_PERFORMANCE', payload: perfUpdate });
    }, []),

    // Sync action
    syncData: useCallback(async () => {
      return measureAsync(
        async () => {
          dispatch({ type: 'UPDATE_LAST_SYNC' });
          // Implement actual sync logic here
        },
        'sync_data'
      );
    }, [measureAsync]),

    // Reset action
    resetState: useCallback(() => {
      dispatch({ type: 'RESET_STATE' });
      invalidateCache();
    }, [invalidateCache]),
  };

  return (
    <EnhancedApplicationContext.Provider value={{ state, actions }}>
      {children}
    </EnhancedApplicationContext.Provider>
  );
}

// Enhanced hooks
export function useEnhancedApplicationState() {
  const context = useContext(EnhancedApplicationContext);
  if (!context) {
    throw new Error('useEnhancedApplicationState must be used within an EnhancedApplicationProvider');
  }
  return context;
}

// Selector hooks with memoization
export function useUser() {
  const { state } = useEnhancedApplicationState();
  return state.user;
}

export function useJobs() {
  const { state } = useEnhancedApplicationState();
  return state.jobs;
}

export function useBookmarks() {
  const { state } = useEnhancedApplicationState();
  return state.bookmarks;
}

export function useSearch() {
  const { state } = useEnhancedApplicationState();
  return state.search;
}

export function useUI() {
  const { state } = useEnhancedApplicationState();
  return state.ui;
}

export function usePerformanceMetrics() {
  const { state } = useEnhancedApplicationState();
  return state.performance;
}

export function useConnectionStatus() {
  const { state } = useEnhancedApplicationState();
  return {
    offline: state.offline,
    lastSync: state.lastSync,
  };
}