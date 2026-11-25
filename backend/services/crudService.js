// ---------------------------------------------------------------------
// Reusable SQL helper for the simple "Create, Read, Update, Delete"
// operations every module needs.
//
// SECURITY: all VALUES are sent as "?" parameters (parameterized
// queries), so SQL injection is not possible. Table and column NAMES
// come only from this code (never from the user).
//
// Options:
//   table         real table to INSERT / UPDATE / DELETE
//   idColumn      primary key column
//   columns       columns allowed when creating
//   updateColumns columns allowed when updating (default = columns)
//   source        table, view or "(SELECT ...) AS t" used for reading
//   searchColumns columns searched by ?search=
//   filterColumns columns that may be filtered exactly, e.g. ?status=Active
//   orderBy       ORDER BY clause for lists
// ---------------------------------------------------------------------
const { pool } = require('../config/db');

// Keep only allowed columns; empty strings become NULL.
function pickColumns(data, allowed) {
  const row = {};
  for (const col of allowed) {
    if (data[col] !== undefined) {
      row[col] = typeof data[col] === 'string' && data[col].trim() === '' ? null : data[col];
      if (typeof row[col] === 'string') row[col] = row[col].trim();
    }
  }
  return row;
}

function createCrudService(options) {
  const {
    table,
    idColumn,
    columns,
    updateColumns = columns,
    source = table,
    searchColumns = [],
    filterColumns = [],
    orderBy = `${idColumn} DESC`,
  } = options;

  async function list(query = {}, scope = {}) {
    const where = [];
    const params = [];

    if (query.search && searchColumns.length > 0) {
      where.push(`(${searchColumns.map((c) => `${c} LIKE ?`).join(' OR ')})`);
      searchColumns.forEach(() => params.push(`%${query.search}%`));
    }
    for (const col of filterColumns) {
      if (query[col] !== undefined && query[col] !== '') {
        where.push(`${col} = ?`);
        params.push(query[col]);
      }
    }
    for (const [col, value] of Object.entries(scope)) {
      where.push(`${col} = ?`);
      params.push(value);
    }

    const sql =
      `SELECT * FROM ${source}` +
      (where.length ? ` WHERE ${where.join(' AND ')}` : '') +
      ` ORDER BY ${orderBy} LIMIT 1000`;
    const [rows] = await pool.query(sql, params);
    return rows;
  }

  async function getById(id, scope = {}) {
    const where = [`${idColumn} = ?`];
    const params = [id];
    for (const [col, value] of Object.entries(scope)) {
      where.push(`${col} = ?`);
      params.push(value);
    }
    const [rows] = await pool.query(`SELECT * FROM ${source} WHERE ${where.join(' AND ')}`, params);
    return rows[0] || null;
  }

  async function create(data, conn = pool) {
    const row = pickColumns(data, columns);
    const cols = Object.keys(row);
    const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
    const [result] = await conn.query(sql, Object.values(row));
    return result.insertId;
  }

  async function update(id, data, conn = pool) {
    const row = pickColumns(data, updateColumns);
    const cols = Object.keys(row);
    if (cols.length === 0) return false;
    const sql = `UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE ${idColumn} = ?`;
    const [result] = await conn.query(sql, [...Object.values(row), id]);
    return result.affectedRows > 0;
  }

  async function remove(id) {
    const [result] = await pool.query(`DELETE FROM ${table} WHERE ${idColumn} = ?`, [id]);
    return result.affectedRows > 0;
  }

  return { list, getById, create, update, remove, idColumn };
}

module.exports = { createCrudService, pickColumns };
