'use client';

import { useState, useCallback, useRef } from 'react';

/**
 * Hook pour les mises à jour optimistes avec rollback automatique
 */
export function useOptimisticUpdate<T, P>(
  updateFunction: (params: P) => Promise<T>,
  options: {
    onSuccess?: (data: T) => void;
    onError?: (error: Error) => void;
    rollbackData?: T;
  } = {}
) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const originalDataRef = useRef<T | undefined>(options.rollbackData);

  const executeUpdate = useCallback(async (params: P, optimisticData?: T) => {
    setIsUpdating(true);
    setError(null);

    try {
      // Sauvegarder les données originales si non fournies
      if (optimisticData !== undefined) {
        originalDataRef.current = optimisticData;
      }

      const result = await updateFunction(params);
      options.onSuccess?.(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      options.onError?.(error);
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, [updateFunction, options]);

  const rollback = useCallback(() => {
    if (originalDataRef.current !== undefined) {
      // Simuler un rollback en retournant les données originales
      return Promise.resolve(originalDataRef.current);
    }
    return Promise.reject(new Error('No original data to rollback to'));
  }, []);

  return {
    executeUpdate,
    isUpdating,
    error,
    rollback,
    clearError: () => setError(null),
  };
}

/**
 * Hook pour gérer les états de chargement optimisés
 */
export function useOptimisticState<T>(
  initialState: T,
  options: {
    debounceMs?: number;
    maxRetries?: number;
    retryDelay?: number;
  } = {}
) {
  const [state, setState] = useState<T>(initialState);
  const [optimisticState, setOptimisticState] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const timeoutRef = useRef<NodeJS.Timeout>();
  const retryCountRef = useRef(0);
  const { debounceMs = 300, maxRetries = 3, retryDelay = 1000 } = options;

  const updateState = useCallback((
    newState: T | ((prev: T) => T),
    optimistic: boolean = false
  ) => {
    if (optimistic) {
      setOptimisticState(typeof newState === 'function' ? (newState as Function)(state) : newState);
    } else {
      setState(newState);
      setOptimisticState(null);
    }
  }, [state]);

  const updateWithRetry = useCallback(async (
    updateFunction: () => Promise<T>,
    optimisticUpdate?: T
  ) => {
    setIsLoading(true);
    setError(null);

    // Appliquer la mise à jour optimiste
    if (optimisticUpdate !== undefined) {
      setOptimisticState(optimisticUpdate);
    }

    const attemptUpdate = async (attempt: number): Promise<T> => {
      try {
        const result = await updateFunction();
        setState(result);
        setOptimisticState(null);
        retryCountRef.current = 0;
        return result;
      } catch (err) {
        if (attempt < maxRetries) {
          retryCountRef.current = attempt;
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
          return attemptUpdate(attempt + 1);
        }
        throw err;
      }
    };

    try {
      return await attemptUpdate(1);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      setOptimisticState(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [maxRetries, retryDelay]);

  // Debounce pour les mises à jour fréquentes
  const debouncedUpdate = useCallback((
    updateFunction: () => Promise<T>,
    optimisticUpdate?: T
  ) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      updateWithRetry(updateFunction, optimisticUpdate);
    }, debounceMs);
  }, [updateWithRetry, debounceMs]);

  return {
    state: optimisticState !== null ? optimisticState : state,
    setState: updateState,
    isLoading,
    error,
    updateWithRetry,
    debouncedUpdate,
    clearError: () => setError(null),
    isOptimistic: optimisticState !== null,
  };
}

/**
 * Hook pour les formulaires avec validation optimisée
 */
export function useOptimisticForm<T extends Record<string, any>>(
  initialValues: T,
  validationSchema?: {
    validate: (data: T) => { [K in keyof T]?: string } | null;
  }
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<{ [K in keyof T]?: string }>({});
  const [touched, setTouched] = useState<{ [K in keyof T]?: boolean }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<Error | null>(null);

  const setValue = useCallback((field: keyof T, value: T[keyof T]) => {
    setValues(prev => ({ ...prev, [field]: value }));
    setTouched(prev => ({ ...prev, [field]: true }));
    
    // Validation en temps réel
    if (validationSchema) {
      const newValues = { ...values, [field]: value };
      const validationErrors = validationSchema.validate(newValues);
      setErrors(validationErrors || {});
    }
  }, [values, validationSchema]);

  const setValuesBulk = useCallback((newValues: Partial<T>) => {
    setValues(prev => ({ ...prev, ...newValues }));
    setTouched(Object.keys(newValues).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
    
    if (validationSchema) {
      const updatedValues = { ...values, ...newValues };
      const validationErrors = validationSchema.validate(updatedValues);
      setErrors(validationErrors || {});
    }
  }, [values, validationSchema]);

  const validate = useCallback(() => {
    if (!validationSchema) return true;
    
    const validationErrors = validationSchema.validate(values);
    setErrors(validationErrors || {});
    return !validationErrors;
  }, [values, validationSchema]);

  const submit = useCallback(async (
    submitFunction: (data: T) => Promise<any>,
    optimisticData?: T
  ) => {
    if (!validate()) {
      throw new Error('Validation failed');
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Appliquer les données optimistes
      if (optimisticData) {
        setValues(optimisticData);
      }

      const result = await submitFunction(values);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Submit failed');
      setSubmitError(error);
      
      // Rollback en cas d'erreur
      if (optimisticData) {
        setValues(values);
      }
      
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validate]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setSubmitError(null);
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    submitError,
    setValue,
    setValuesBulk,
    validate,
    submit,
    reset,
    isValid: Object.keys(errors).length === 0,
    isDirty: JSON.stringify(values) !== JSON.stringify(initialValues),
  };
}
