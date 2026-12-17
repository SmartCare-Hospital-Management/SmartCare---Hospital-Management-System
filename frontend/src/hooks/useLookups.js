
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

export function useLookups(sources = {}) {
  const [lookups, setLookups] = useState({});

  // Create a stable key from the actual lookup request configuration.
  const sourceKey = JSON.stringify(
    Object.entries(sources).map(([name, source]) => [
      name,
      source.endpoint,
      source.params ?? null,
    ])
  );

  // Keep the request configuration stable when its contents haven't changed.
  const sourceEntries = useMemo(
    () => JSON.parse(sourceKey),
    [sourceKey]
  );

  const reload = useCallback(async () => {
    const results = await Promise.all(
      sourceEntries.map(async ([, endpoint, params]) => {
        try {
          return await api.get(endpoint, params);
        } catch (error) {
          console.error(`Failed to load lookup: ${endpoint}`, error);
          return [];
        }
      })
    );

    const next = {};

    sourceEntries.forEach(([name], index) => {
      next[name] = results[index];
    });

    setLookups(next);
  }, [sourceEntries]);

  useEffect(() => {
    if (sourceEntries.length > 0) {
      reload();
    } else {
      setLookups({});
    }
  }, [reload, sourceEntries.length]);

  return { lookups, reload };
}

/** Turns lookup rows into <option> items for one field */
export function optionsForField(field, lookups, form, mode) {
  if (field.options) {
    const list =
      typeof field.options === 'function'
        ? field.options(form, mode)
        : field.options;

    return list.map((option) =>
      typeof option === 'object'
        ? option
        : { value: option, label: option }
    );
  }

  if (field.optionsFrom) {
    const source = field.optionsFrom;
    const rows = lookups[field.name] || [];

    return rows
      .filter(
        (row) => !source.filter || source.filter(row, form, mode)
      )
      .map((row) => ({
        value: row[source.value],
        label:
          typeof source.label === 'function'
            ? source.label(row)
            : row[source.label],
      }));
  }

  return [];
}
