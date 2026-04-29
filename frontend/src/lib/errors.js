// Extract a human-readable error message from any axios error response
export const getErrorMessage = (err, fallback = 'Une erreur est survenue') => {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    // Pydantic validation errors: [{type, loc, msg, input, ctx}, ...]
    const first = detail[0];
    if (first?.msg) {
      const field = Array.isArray(first.loc) ? first.loc.slice(-1)[0] : '';
      return field ? `${field}: ${first.msg}` : first.msg;
    }
  }
  if (err?.message) return err.message;
  return fallback;
};
