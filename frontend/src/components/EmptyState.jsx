export default function EmptyState({ title = 'No records found', text }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">📭</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
    </div>
  );
}
