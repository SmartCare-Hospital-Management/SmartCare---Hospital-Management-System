import CrudPage from '../components/CrudPage';
import { MEDICINE_TYPES } from '../config/options';
import { money } from '../utils/format';

const columns = [
  { key: 'medicine_name', label: 'Medicine' },
  { key: 'manufacturer', label: 'Manufacturer' },
  { key: 'medicine_type', label: 'Type' },
  { key: 'unit_price', label: 'Unit price', align: 'right', render: (r) => money(r.unit_price) },
  { key: 'description', label: 'Description' },
];

const fields = [
  { name: 'medicine_name', label: 'Medicine name', required: true, maxLength: 100, placeholder: 'e.g. Paracetamol 500mg' },
  { name: 'manufacturer', label: 'Manufacturer', required: true, maxLength: 100 },
  { name: 'medicine_type', label: 'Type', type: 'select', options: MEDICINE_TYPES, required: true },
  { name: 'unit_price', label: 'Unit price (Rs.)', type: 'number', min: 0, step: '0.01', required: true },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 255, full: true },
];

export default function MedicinesPage() {
  return (
    <CrudPage
      title="Medicines"
      endpoint="/medicines"
      idField="medicine_id"
      module="medicines"
      columns={columns}
      fields={fields}
      filters={[{ name: 'medicine_type', label: 'types', options: MEDICINE_TYPES }]}
      searchPlaceholder="Search by medicine or manufacturer..."
      deleteMessage={(r) => `Delete ${r.medicine_name}? Medicines used in prescriptions cannot be deleted.`}
    />
  );
}
