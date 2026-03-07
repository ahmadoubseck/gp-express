// Utilitaires de sécurité pour l'application GP Express

/**
 * Nettoie et valide une chaîne de caractères
 */
export function sanitizeString(input: string, maxLength: number = 1000): string {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .substring(0, maxLength)
    .replace(/[<>]/g, '') // Supprime les balises HTML
    .replace(/javascript:/gi, '') // Supprime les protocoles javascript
    .replace(/on\w+=/gi, ''); // Supprime les gestionnaires d'événements
}

/**
 * Valide un email avec regex stricte
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Valide un numéro de téléphone (France/Sénégal)
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^(\+33|\\+221|0)[1-9][0-9]{8,14}$/;
  return phoneRegex.test(phone);
}

/**
 * Valide une ville (lettres, espaces, tirets, apostrophes)
 */
export function validateCity(city: string): boolean {
  const cityRegex = /^[a-zA-Z\\s\\-\\']{2,50}$/;
  return cityRegex.test(city);
}

/**
 * Valide un poids numérique
 */
export function validateWeight(weight: number, min: number = 0.1, max: number = 100): boolean {
  return typeof weight === 'number' && weight >= min && weight <= max;
}

/**
 * Valide une valeur monétaire
 */
export function validateAmount(amount: number, min: number = 1, max: number = 10000): boolean {
  return typeof amount === 'number' && amount >= min && amount <= max;
}

/**
 * Génère un token CSRF simple
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Vérifie si une requête vient du même domaine
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  return !!(origin && host && origin.includes(host));
}

/**
 * Rate limiting simple en mémoire
 */
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  
  constructor(private maxRequests: number = 10, private windowMs: number = 60000) {}
  
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // Nettoyer les anciennes requêtes
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(identifier, validRequests);
    return true;
  }
}

export const rateLimiter = new RateLimiter();

/**
 * Masque les informations sensibles dans les logs
 */
export function sanitizeForLogging(obj: any): any {
  if (typeof obj !== 'object' || obj === null) return obj;
  
  const sensitiveFields = ['password', 'email', 'phone', 'token', 'secret', 'key'];
  const sanitized = { ...obj };
  
  for (const key in sanitized) {
    if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object') {
      sanitized[key] = sanitizeForLogging(sanitized[key]);
    }
  }
  
  return sanitized;
}

/**
 * Validation des types de produits autorisés
 */
export const ALLOWED_PRODUCT_TYPES = [
  'enveloppe', 'telephone', 'iphone', 'ordinateur', 
  'bazin', 'perruque', 'airpods', 'autre'
] as const;

export function isValidProductType(type: string): type is typeof ALLOWED_PRODUCT_TYPES[number] {
  return ALLOWED_PRODUCT_TYPES.includes(type as any);
}

/**
 * Validation des méthodes de contact
 */
export const ALLOWED_CONTACT_METHODS = ['whatsapp', 'telephone'] as const;

export function isValidContactMethod(method: string): method is typeof ALLOWED_CONTACT_METHODS[number] {
  return ALLOWED_CONTACT_METHODS.includes(method as any);
}
