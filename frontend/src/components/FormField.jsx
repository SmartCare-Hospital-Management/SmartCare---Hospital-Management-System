// One labelled input / select / textarea with its error message
import { isFieldRequired } from '../utils/validation';

export default function FormField({ field, value, onChange, error, options, form }) {
  const id = `field-${field.name}`;
  const required = isFieldRequired(field, form || {});
  const common = {
    id,
    name: field.name,
    value: value ?? '',
    onChange: (e) => onChange(field.name, e.target.value),
    disabled: field.disabled,
    'aria-invalid': Boolean(error),
  };

  let input;
  if (field.type === 'select') {
    input = (
      <select {...common}>
        <option value="">{field.placeholder || `Select ${field.label.toLowerCase()}`}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'textarea') {
    input = <textarea rows={3} maxLength={field.maxLength} placeholder={field.placeholder} {...common} />;
  } else {
    input = (
      <input
        type={field.type || 'text'}
        min={field.min}
        max={field.max}
        step={field.step}
        maxLength={field.maxLength}
        placeholder={field.placeholder}
        autoComplete={field.type === 'password' ? 'new-password' : 'off'}
        {...common}
      />
    );
  }

  return (
    <div className={`form-field ${field.full ? 'full' : ''} ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>
        {field.label}
        {required && <span className="required">*</span>}
      </label>
      {input}
      {field.help && !error && <small className="help">{field.help}</small>}
      {error && <small className="field-error">{error}</small>}
    </div>
  );
}
