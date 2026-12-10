export const mediaUrl = (value) => {
  if (!value || typeof value !== 'string') return '';

  try {
    return new URL(value, import.meta.env.VITE_API_URL || window.location.origin).toString();
  } catch {
    return value;
  }
};
