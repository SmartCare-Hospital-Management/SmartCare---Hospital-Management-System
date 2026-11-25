import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { ROOM_STATUS, ROOM_TYPES } from '../config/options';
import { money } from '../utils/format';

const departmentSource = { endpoint: '/departments', value: 'department_id', label: 'department_name' };

const columns = [
  { key: 'room_number', label: 'Room' },
  { key: 'room_type', label: 'Type' },
  { key: 'department_name', label: 'Department' },
  { key: 'floor_number', label: 'Floor', align: 'right' },
  { key: 'daily_rate', label: 'Daily rate', align: 'right', render: (r) => money(r.daily_rate) },
  { key: 'room_status', label: 'Status', render: (r) => <StatusBadge value={r.room_status} /> },
];

const fields = [
  { name: 'room_number', label: 'Room number', required: true, maxLength: 10, placeholder: 'e.g. A-201' },
  { name: 'department_id', label: 'Department', type: 'select', required: true, optionsFrom: departmentSource },
  { name: 'room_type', label: 'Room type', type: 'select', options: ROOM_TYPES, required: true },
  { name: 'floor_number', label: 'Floor', type: 'number', min: 0, max: 50, integer: true, required: true, defaultValue: '0' },
  { name: 'daily_rate', label: 'Daily rate (Rs.)', type: 'number', min: 0, step: '0.01', required: true },
  {
    name: 'room_status',
    label: 'Status',
    type: 'select',
    required: true,
    defaultValue: 'Available',
    // "Occupied" is set automatically by admissions, so it cannot be chosen by hand
    options: (form) => (form.room_status_original === 'Occupied' ? ['Occupied'] : ['Available', 'Maintenance']),
    help: 'Occupied is set automatically when a patient is admitted.',
  },
];

export default function RoomsPage() {
  return (
    <CrudPage
      title="Rooms"
      endpoint="/rooms"
      idField="room_id"
      module="rooms"
      columns={columns}
      fields={fields}
      toForm={(row) => ({ ...row, room_status_original: row.room_status })}
      filters={[
        { name: 'room_status', label: 'statuses', options: ROOM_STATUS },
        { name: 'room_type', label: 'types', options: ROOM_TYPES },
      ]}
      searchPlaceholder="Search by room number, type, department..."
      deleteMessage={(r) => `Delete room ${r.room_number}? Rooms used in admissions cannot be deleted.`}
    />
  );
}
