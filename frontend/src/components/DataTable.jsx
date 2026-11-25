// Simple responsive table
import EmptyState from './EmptyState';

export default function DataTable({ columns, rows, rowKey, actions, emptyTitle, emptyText }) {
  if (!rows || rows.length === 0) return <EmptyState title={emptyTitle} text={emptyText} />;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.align === 'right' ? 'right' : ''}>
                {c.label}
              </th>
            ))}
            {actions && <th className="right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label} className={c.align === 'right' ? 'right' : ''}>
                  {c.render ? c.render(row) : row[c.key] ?? '—'}
                </td>
              ))}
              {actions && (
                <td className="right actions-cell" data-label="Actions">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
