import { createContext, useContext, useReducer, ReactNode, useCallback } from 'react';
import { logger } from '@/utils/logger';

// Application State Types
interface User {
  id: string;
  email: string;
  role: string;
  profile?: any;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string[];
  benefits: string[];
  salary_range?: string;
  job_type: string;
  status: string;
  created_at: string;
}

interface ApplicationState {
  user: User | null;
  jobs: Job[];
  bookmarkedJobs: string[];
  searchResults: Job[];
  recommendations: any[];
  loading: {
    user: boolean;
    jobs: boolean;
    search: boolean;
    recommendations: boolean;
  };
  error: {
    user: string | null;
    jobs: string | null;
    search: string | null;
    recommendations: string | null;
  };
  cache: {
    jobs: Map<string, { data: Job; timestamp: number }>;
    profiles: Map<string, { data: any; timestamp: number }>;
    recommendations: Map<string, { data: any[]; timestamp: number }>;
  };
  ui: {
    sidebarOpen: boolean;
    theme: 'light' | 'dark' | 'system';
    viewMode: 'grid' | 'list';
  };
}

// Action Types
type ApplicationAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_JOBS'; payload: Job[] }
  | { type: 'ADD_JOB'; payload: Job }
  | { type: 'UPDATE_JOB'; payload: { id: string; updates: Partial<Job> } }
  | { type: 'SET_BOOKMARKS'; payload: string[] }
  | { type: 'TOGGLE_BOOKMARK'; payload: string }
  | { type: 'SET_SEARCH_RESULTS'; payload: Job[] }
  | { type: 'SET_RECOMMENDATIONS'; payload: any[] }
  | { type: 'SET_LOADING'; payload: { key: keyof ApplicationState['loading']; value: boolean } }
  | { type: 'SET_ERROR'; payload: { key: keyof ApplicationState['error']; value: string | null } }
  | { type: 'CACHE_DATA'; payload: { type: 'jobs' | 'profiles' | 'recommendations'; key: string; data: any } }
  | { type: 'CLEAR_CACHE'; payload?: 'jobs' | 'profiles' | 'recommendations' }
  | { type: 'SET_UI'; payload: Partial<ApplicationState['ui']> }
  | { type: 'RESET_STATE' };

// Initial State
const initialState: ApplicationState = {
  user: null,
  jobs: [],
  bookmarkedJobs: [],
  searchResults: [],
  recommendations: [],
  loading: {
    user: false,
    jobs: false,
    search: false,
    recommendations: false,
  },
  error: {
    user: null,
    jobs: null,
    search: null,
    recommendations: null,
  },
  cache: {
    jobs: new Map(),
    profiles: new Map(),
    recommendations: new Map(),
  },
  ui: {
    sidebarOpen: true,
    theme: 'system',
    viewMode: 'grid',
  },
};

// Reducer
function applicationReducer(state: ApplicationState, action: ApplicationAction): ApplicationState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'SET_JOBS':
      return { ...state, jobs: action.payload };

    case 'ADD_JOB':
      return { ...state, jobs: [...state.jobs, action.payload] };

    case 'UPDATE_JOB':
      return {
        ...state,
        jobs: state.jobs.map(job =>
          job.id === action.payload.id ? { ...job, ...action.payload.updates } : job
        ),
      };

    case 'SET_BOOKMARKS':
      return { ...state, bookmarkedJobs: action.payload };

    case 'TOGGLE_BOOKMARK':
      const jobId = action.payload;
      const isBookmarked = state.bookmarkedJobs.includes(jobId);
      return {
        ...state,
        bookmarkedJobs: isBookmarked
          ? state.bookmarkedJobs.filter(id => id !== jobId)
          : [...state.bookmarkedJobs, jobId],
      };

    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };

    case 'SET_RECOMMENDATIONS':
      return { ...state, recommendations: action.payload };

    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: { ...state.error, [action.payload.key]: action.payload.value },
      };

    case 'CACHE_DATA':
      const { type, key, data } = action.payload;
      const newCache = new Map(state.cache[type]);
      newCache.set(key, { data, timestamp: Date.now() });
      return {
        ...state,
        cache: { ...state.cache, [type]: newCache },
      };

    case 'CLEAR_CACHE':
      if (action.payload) {
        return {
          ...state,
          cache: { ...state.cache, [action.payload]: new Map() },
        };
      }
      return {
        ...state,
        cache: {
          jobs: new Map(),
          profiles: new Map(),
          recommendations: new Map(),
        },
      };

    case 'SET_UI':
      return { ...state, ui: { ...state.ui, ...action.payload } };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

// Context
interface ApplicationContextType {
  state: ApplicationState;
  actions: {
    setUser: (user: User | null) => void;
    setJobs: (jobs: Job[]) => void;
    addJob: (job: Job) => void;
    updateJob: (id: string, updates: Partial<Job>) => void;
    setBookmarks: (bookmarks: string[]) => void;
    toggleBookmark: (jobId: string) => void;
    setSearchResults: (results: Job[]) => void;
    setRecommendations: (recommendations: any[]) => void;
    setLoading: (key: keyof ApplicationState['loading'], value: boolean) => void;
    setError: (key: keyof ApplicationState['error'], value: string | null) => void;
    cacheData: (type: 'jobs' | 'profiles' | 'recommendations', key: string, data: any) => void;
    getCachedData: (type: 'jobs' | 'profiles' | 'recommendations', key: string, maxAge?: number) => any | null;
    clearCache: (type?: 'jobs' | 'profiles' | 'recommendations') => void;
    setUI: (updates: Partial<ApplicationState['ui']>) => void;
    resetState: () => void;
  };
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

// Provider
interface ApplicationProviderProps {
  children: ReactNode;
}

export function ApplicationProvider({ children }: ApplicationProviderProps) {
  const [state, dispatch] = useReducer(applicationReducer, initialState);

  // Action creators
  const actions = {
    setUser: useCallback((user: User | null) => {
      dispatch({ type: 'SET_USER', payload: user });
      logger.info('User state updated', { userId: user?.id, role: user?.role });
    }, []),

    setJobs: useCallback((jobs: Job[]) => {
      dispatch({ type: 'SET_JOBS', payload: jobs });
      logger.info('Jobs state updated', { count: jobs.length });
    }, []),

    addJob: useCallback((job: Job) => {
      dispatch({ type: 'ADD_JOB', payload: job });
      logger.info('Job added', { jobId: job.id, title: job.title });
    }, []),

    updateJob: useCallback((id: string, updates: Partial<Job>) => {
      dispatch({ type: 'UPDATE_JOB', payload: { id, updates } });
      logger.info('Job updated', { jobId: id, updates: Object.keys(updates) });
    }, []),

    setBookmarks: useCallback((bookmarks: string[]) => {
      dispatch({ type: 'SET_BOOKMARKS', payload: bookmarks });
    }, []),

    toggleBookmark: useCallback((jobId: string) => {
      dispatch({ type: 'TOGGLE_BOOKMARK', payload: jobId });
      logger.info('Bookmark toggled', { jobId });
    }, []),

    setSearchResults: useCallback((results: Job[]) => {
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: results });
      logger.info('Search results updated', { count: results.length });
    }, []),

    setRecommendations: useCallback((recommendations: any[]) => {
      dispatch({ type: 'SET_RECOMMENDATIONS', payload: recommendations });
      logger.info('Recommendations updated', { count: recommendations.length });
    }, []),

    setLoading: useCallback((key: keyof ApplicationState['loading'], value: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: { key, value } });
    }, []),

    setError: useCallback((key: keyof ApplicationState['error'], value: string | null) => {
      dispatch({ type: 'SET_ERROR', payload: { key, value } });
      if (value) {
        logger.error(`${key} error`, { error: value });
      }
    }, []),

    cacheData: useCallback((type: 'jobs' | 'profiles' | 'recommendations', key: string, data: any) => {
      dispatch({ type: 'CACHE_DATA', payload: { type, key, data } });
      logger.debug('Data cached', { type, key, dataSize: JSON.stringify(data).length });
    }, []),

    getCachedData: useCallback((type: 'jobs' | 'profiles' | 'recommendations', key: string, maxAge = 5 * 60 * 1000) => {
      const cached = state.cache[type].get(key);
      if (!cached) return null;
      
      const isExpired = Date.now() - cached.timestamp > maxAge;
      if (isExpired) {
        dispatch({ type: 'CACHE_DATA', payload: { type, key, data: null } });
        return null;
      }
      
      logger.debug('Cache hit', { type, key, age: Date.now() - cached.timestamp });
      return cached.data;
    }, [state.cache]),

    clearCache: useCallback((type?: 'jobs' | 'profiles' | 'recommendations') => {
      dispatch({ type: 'CLEAR_CACHE', payload: type });
      logger.info('Cache cleared', { type: type || 'all' });
    }, []),

    setUI: useCallback((updates: Partial<ApplicationState['ui']>) => {
      dispatch({ type: 'SET_UI', payload: updates });
    }, []),

    resetState: useCallback(() => {
      dispatch({ type: 'RESET_STATE' });
      logger.info('Application state reset');
    }, []),
  };

  const value = { state, actions };

  return (
    <ApplicationContext.Provider value={value}>
      {children}
    </ApplicationContext.Provider>
  );
}

// Hook
export function useApplicationState() {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplicationState must be used within an ApplicationProvider');
  }
  return context;
}

// Selector hooks for performance
export function useUser() {
  const { state } = useApplicationState();
  return state.user;
}

export function useJobs() {
  const { state } = useApplicationState();
  return state.jobs;
}

export function useBookmarks() {
  const { state } = useApplicationState();
  return state.bookmarkedJobs;
}

export function useLoading() {
  const { state } = useApplicationState();
  return state.loading;
}

export function useErrors() {
  const { state } = useApplicationState();
  return state.error;
}

export function useUI() {
  const { state } = useApplicationState();
  return state.ui;
}