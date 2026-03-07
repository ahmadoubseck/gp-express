'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Input } from './input';
import { Label } from './label';
import { FormField, FormItem, FormControl, FormMessage } from './form';

interface SecureInputProps {
  name: string;
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'number';
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  className?: string;
  sanitize?: boolean;
  debounceMs?: number;
}

export function SecureInput({
  name,
  label,
  placeholder,
  type = 'text',
  maxLength = 1000,
  required = false,
  disabled = false,
  value,
  onChange,
  onBlur,
  error,
  className,
  sanitize = true,
  debounceMs = 300,
}: SecureInputProps) {
  const [localValue, setLocalValue] = useState(value || '');
  const [isFocused, setIsFocused] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Sanitisation function
  const sanitizeInput = (input: string): string => {
    if (!sanitize) return input;
    
    return input
      .trim()
      .substring(0, maxLength)
      .replace(/[<>]/g, '') // Supprime les balises HTML
      .replace(/javascript:/gi, '') // Supprime les protocoles javascript
      .replace(/on\\w+=/gi, ''); // Supprime les gestionnaires d'événements
  };

  // Gestion du changement avec debounce
  const handleChange = (newValue: string) => {
    setLocalValue(newValue);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      const sanitizedValue = sanitizeInput(newValue);
      onChange?.(sanitizedValue);
    }, debounceMs);
  };

  // Validation spécifique selon le type
  const validateInput = (input: string): boolean => {
    switch (type) {
      case 'email':
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/;
        return emailRegex.test(input) && input.length <= 254;
      
      case 'tel':
        const phoneRegex = /^(\\+33|\\+221|0)[1-9][0-9]{8,14}$/;
        return phoneRegex.test(input);
      
      case 'number':
        return !isNaN(Number(input)) && Number(input) >= 0;
      
      case 'text':
      default:
        return input.length <= maxLength;
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const sanitizedValue = sanitizeInput(localValue);
    setLocalValue(sanitizedValue);
    onChange?.(sanitizedValue);
    onBlur?.();
  };

  const handleFocus = () => setIsFocused(true);

  // Effet pour synchroniser avec la valeur externe
  useEffect(() => {
    if (value !== undefined && value !== localValue) {
      setLocalValue(value);
    }
  }, [value]);

  // Nettoyer le timeout au démontage
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const isValid = validateInput(localValue);
  const showError = error || (!isValid && localValue.length > 0);

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <Label 
          htmlFor={name} 
          className={`text-sm font-medium ${
            showError ? 'text-destructive' : 'text-foreground'
          }`}
        >
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      
      <Input
        id={name}
        type={type}
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className={`
          ${showError ? 'border-destructive focus:ring-destructive' : ''}
          ${isFocused ? 'ring-2 ring-primary/20' : ''}
          transition-all duration-200
        `}
        autoComplete={type === 'email' ? 'email' : type === 'tel' ? 'tel' : 'off'}
        spellCheck={false}
      />
      
      {showError && (
        <p className="text-sm text-destructive animate-in fade-in-0 slide-in-from-top-1">
          {error || `Format invalide pour ce champ`}
        </p>
      )}
      
      {/* Indicateur de sécurité */}
      {sanitize && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>Sécurisé</span>
        </div>
      )}
    </div>
  );
}

// Version pour React Hook Form
export function SecureFormField({
  control,
  name,
  label,
  placeholder,
  type = 'text',
  maxLength = 1000,
  required = false,
  disabled = false,
  className,
  sanitize = true,
}: {
  control: any;
  name: string;
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'number';
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  sanitize?: boolean;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={className}>
          {label && <Label>{label}</Label>}
          <FormControl>
            <SecureInput
              {...field}
              type={type}
              placeholder={placeholder}
              maxLength={maxLength}
              required={required}
              disabled={disabled}
              error={fieldState.error?.message}
              sanitize={sanitize}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
