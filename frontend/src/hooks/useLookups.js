// ---------------------------------------------------------------------
// Loads the data needed for dropdowns (e.g. list of departments).
//   sources = { department_id: { endpoint: '/departments', ... }, ... }
// Returns { lookups: { department_id: [rows] }, reload }
// ---------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

export function useLookups(sources) {
  const [lookups, setLookups] = useState({});
  // A stable key so the effect only re-runs when the sources really change
  const key = useMemo(
    () => JSON.stringify(Object.entries(sources).map(([n, s]) => [n, s.endpoint, s.params || null])),
    [sources]
  );

  const reload = useCallback(async () => {
    const entries = Object.entries(sources);
    const results = await Promise.all(
      entries.map(([, s]) => api.get(s.endpoint, s.params).catch(() => []))
    );
    const next = {};
    entries.forEach(([name], i) => {
      next[name] = results[i];
    });
    setLookups(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (Object.keys(sources).length > 0) reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { lookups, reload };
}

/** Turns lookup rows into <option> items for one field */
export function optionsForField(field, lookups, form, mode) {
  if (field.options) {
    const list = typeof field.options === 'function' ? field.options(form, mode) : field.options;
    return list.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
  }
  if (field.optionsFrom) {
    const src = field.optionsFrom;
    const rows = lookups[field.name] || [];
    return rows
      .filter((row) => !src.filter || src.filter(row, form, mode))
      .map((row) => ({
        value: row[src.value],
        label: typeof src.label === 'function' ? src.label(row) : row[src.label],
      }));
  }
  return [];
}
