// Translation utility that works with the LanguageProvider context

// This is a simple fallback translate function for places where we can't use hooks
export const translateFallback = (key: string): string => {
  return key; // Returns the key itself as fallback
};

// The main translation should be done using the useLanguageStore hook directly
export const t = translateFallback;
