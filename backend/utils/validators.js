// ---------------------------------------------------------------------
// Small validation helper (no external library needed).
//
// A "schema" describes the rules for each field, for example:
//   {
//     patient_name: { required: true, maxLength: 100 },
//     phone:        { required: true, type: 'phone' },
//     gender:       { required: true, oneOf: ['Male', 'Female', 'Other'] },
//   }
// validate(data, schema) returns an array of error messages
// (an empty array means the data is valid).
// ---------------------------------------------------------------------

const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[0-9+\-\s]{7,20}$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  time: /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/,
  username: /^[a-zA-Z0-9._]{3,50}$/,
};

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

function isValidDate(value) {
  if (!PATTERNS.date.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Today's date as 'YYYY-MM-DD' (server local time)
function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function labelOf(field, rule) {
  return rule.label || field.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function validate(data, schema) {
  const errors = [];
  const body = data || {};

  for (const [field, rule] of Object.entries(schema)) {
    const value = body[field];
    const label = labelOf(field, rule);

    if (isEmpty(value)) {
      if (rule.required) errors.push(`${label} is required`);
      continue; // optional and empty -> nothing else to check
    }

    const text = String(value).trim();

    switch (rule.type) {
      case 'email':
        if (!PATTERNS.email.test(text)) errors.push(`${label} must be a valid email address`);
        break;
      case 'phone':
        if (!PATTERNS.phone.test(text)) errors.push(`${label} must be a valid phone number (digits, +, - only)`);
        break;
      case 'username':
        if (!PATTERNS.username.test(text)) errors.push(`${label} must be 3-50 characters: letters, numbers, dot or underscore`);
        break;
      case 'date':
        if (!isValidDate(text)) errors.push(`${label} must be a valid date (YYYY-MM-DD)`);
        else if (rule.notFuture && text > today()) errors.push(`${label} cannot be in the future`);
        break;
      case 'time':
        if (!PATTERNS.time.test(text)) errors.push(`${label} must be a valid time (HH:MM)`);
        break;
      case 'integer':
      case 'number': {
        const num = Number(value);
        if (Number.isNaN(num) || (rule.type === 'integer' && !Number.isInteger(num))) {
          errors.push(`${label} must be ${rule.type === 'integer' ? 'a whole number' : 'a number'}`);
        } else {
          if (rule.min !== undefined && num < rule.min) errors.push(`${label} must be at least ${rule.min}`);
          if (rule.max !== undefined && num > rule.max) errors.push(`${label} must be at most ${rule.max}`);
        }
        break;
      }
      default:
        break;
    }

    if (rule.oneOf && !rule.oneOf.includes(text)) {
      errors.push(`${label} must be one of: ${rule.oneOf.join(', ')}`);
    }
    if (rule.maxLength && text.length > rule.maxLength) {
      errors.push(`${label} must be at most ${rule.maxLength} characters`);
    }
    if (rule.minLength && text.length < rule.minLength) {
      errors.push(`${label} must be at least ${rule.minLength} characters`);
    }
  }
  return errors;
}

/** Validate an array of line items (prescription items, bill items ...) */
function validateItems(items, schema, { min = 1, label = 'item' } = {}) {
  if (!Array.isArray(items) || items.length < min) {
    return [`At least ${min} ${label} is required`];
  }
  const errors = [];
  items.forEach((item, index) => {
    validate(item, schema).forEach((msg) => errors.push(`${label} ${index + 1}: ${msg}`));
  });
  return errors;
}

module.exports = { validate, validateItems, isEmpty, today, PATTERNS };
