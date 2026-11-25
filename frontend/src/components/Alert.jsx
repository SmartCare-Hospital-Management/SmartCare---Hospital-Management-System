// Success / error message box
export default function Alert({ type = 'error', message, details = [], onClose }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div>
        <strong>{type === 'error' ? 'Error: ' : ''}</strong>
        {message}
        {details.length > 1 && (
          <ul>
            {details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Close message">
          ×
        </button>
      )}
    </div>
  );
}
