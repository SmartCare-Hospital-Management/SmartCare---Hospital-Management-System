// Renders a list of fields as a form grid
import FormField from './FormField';
import { optionsForField } from '../hooks/useLookups';
import { isFieldVisible } from '../utils/validation';

export default function RecordForm({ fields, form, setField, errors = {}, lookups = {}, mode = 'create' }) {
  return (
    <div className="form-grid">
      {fields
        .filter((f) => isFieldVisible(f, form, mode))
        .map((field) => (
          <FormField
            key={field.name}
            field={field}
            form={form}
            value={form[field.name]}
            onChange={setField}
            error={errors[field.name]}
            options={field.type === 'select' ? optionsForField(field, lookups, form, mode) : []}
          />
        ))}
    </div>
  );
}
