'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * Hook pour debounce une valeur avec performance optimisée
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Nettoyer le timeout précédent
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Créer un nouveau timeout
    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Nettoyer au démontage
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook pour debounce une fonction avec performance optimisée
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  deps: React.DependencyList = []
): T {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const callbackRef = useRef(callback);

  // Mettre à jour la référence du callback quand il change
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback, ...deps]);

  const debouncedCallback = useRef(((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callbackRef.current(...args);
    }, delay);
  }) as T);

  // Nettoyer au démontage
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback.current;
}

/**
 * Hook pour throttle une fonction
 */
export function useThrottledCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  deps: React.DependencyList = []
): T {
  const lastCallRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback, ...deps]);

  const throttledCallback = useRef(((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastCallRef.current >= delay) {
      lastCallRef.current = now;
      callbackRef.current(...args);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        lastCallRef.current = Date.now();
        callbackRef.current(...args);
      }, delay - (now - lastCallRef.current));
    }
  }) as T);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return throttledCallback.current;
}

/**
 * Hook pour optimiser les recherches avec debounce et cache
 */
export function useOptimizedSearch<T>(
  searchFunction: (query: string) => Promise<T[]>,
  debounceMs: number = 300,
  minQueryLength: number = 2
) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const cacheRef = useRef<Map<string, T[]>>(new Map());
  const debouncedQuery = useDebounce(query, debounceMs);

  useEffect(() => {
    // Ignorer les requêtes trop courtes
    if (debouncedQuery.length < minQueryLength) {
      setResults([]);
      setError(null);
      return;
    }

    // Vérifier le cache
    const cached = cacheRef.current.get(debouncedQuery);
    if (cached) {
      setResults(cached);
      setError(null);
      return;
    }

    // Effectuer la recherche
    const performSearch = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const searchResults = await searchFunction(debouncedQuery);
        setResults(searchResults);
        
        // Mettre en cache
        cacheRef.current.set(debouncedQuery, searchResults);
        
        // Limiter la taille du cache
        if (cacheRef.current.size > 100) {
          const firstKey = cacheRef.current.keys().next().value;
          if (firstKey) {
            cacheRef.current.delete(firstKey);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur de recherche');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery, searchFunction, minQueryLength]);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    clearCache: () => cacheRef.current.clear(),
  };
}
