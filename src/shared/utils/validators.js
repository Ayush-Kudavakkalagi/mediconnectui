export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const isValidPhone = (phone) =>
  /^[0-9+\-\s()]{7,15}$/.test(String(phone || '').trim());

export const validateRequiredFields = (values, requiredKeys) => {
  const errors = {};
  requiredKeys.forEach(({ key, label }) => {
    const val = values[key];
    if (val === undefined || val === null || String(val).trim() === '') {
      errors[key] = `${label} is required`;
    }
  });
  return errors;
};
