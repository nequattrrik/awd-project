export function validateRequired(value: string, fieldName: string): string | null {
    if (!value || !value.trim()) {
      return `${fieldName} is required.`;
    }
    return null;
  }
  
  export function validateEmail(email: string): string | null {
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) return "Email is required.";
    if (!emailRegex.test(trimmed)) return "Invalid email address.";
    return null;
  }
  
  export function validateProgrammeLevel(level: string): string | null {
    if (level !== "Undergraduate" && level !== "Postgraduate") {
      return "Invalid programme level.";
    }
    return null;
  }