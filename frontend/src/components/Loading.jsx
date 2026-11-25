export default function Loading({ text = 'Loading...' }) {
  return (
    <div className="loading">
      <span className="spinner" aria-hidden="true" />
      {text}
    </div>
  );
}
