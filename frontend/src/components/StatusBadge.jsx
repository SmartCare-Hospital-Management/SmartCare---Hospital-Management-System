// Coloured label for statuses like "Paid", "Pending", "Cancelled"
const COLORS = {
  green: ['Active', 'Available', 'Completed', 'Paid', 'Discharged'],
  blue: ['Scheduled', 'Admitted', 'In Progress', 'Occupied'],
  amber: ['Pending', 'Partially Paid', 'On Leave', 'Maintenance', 'No-Show'],
  red: ['Cancelled', 'Unpaid', 'Inactive', 'Unavailable', 'Resigned', 'Failed'],
};

export default function StatusBadge({ value }) {
  if (!value) return <span>—</span>;
  const color = Object.keys(COLORS).find((c) => COLORS[c].includes(value)) || 'gray';
  return <span className={`badge badge-${color}`}>{value}</span>;
}
