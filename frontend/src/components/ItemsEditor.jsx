// Editable list of line items inside the "create" form
// (medicines of a prescription, tests of a lab order, charges of a bill)
import FormField from './FormField';
import { optionsForField } from '../hooks/useLookups';

export default function ItemsEditor({ config, items, setItems, errors = [], lookups, form }) {
  const update = (index, name, value) => {
    setItems(items.map((item, i) => (i === index ? { ...item, [name]: value } : item)));
  };
  const add = () => setItems([...items, { ...config.emptyItem }]);
  const remove = (index) => setItems(items.filter((_, i) => i !== index));

  return (
    <div className="items-editor">
      <div className="items-header">
        <h3>{config.label}</h3>
        <button type="button" className="btn btn-light btn-sm" onClick={add}>
          + Add {config.itemName}
        </button>
      </div>
      {items.length === 0 && <p className="muted">Add at least one {config.itemName}.</p>}
      {items.map((item, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <div className="item-row" key={index}>
          <span className="item-number">{index + 1}</span>
          <div className="item-fields">
            {config.fields.map((field) => (
              <FormField
                key={field.name}
                field={field}
                form={item}
                value={item[field.name]}
                onChange={(name, value) => update(index, name, value)}
                error={errors[index] && errors[index][field.name]}
                options={field.type === 'select' ? optionsForField(field, lookups, form, 'create') : []}
              />
            ))}
          </div>
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => remove(index)}
            aria-label={`Remove ${config.itemName} ${index + 1}`}
            disabled={items.length === 1}
            title={items.length === 1 ? 'At least one is required' : 'Remove'}
          >
            ×
          </button>
        </div>
      ))}
      {config.summary && <div className="items-summary">{config.summary(items, form)}</div>}
    </div>
  );
}
