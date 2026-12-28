import type { SqlJsStatic } from 'sql.js'
import { seed, type Cell, type Result } from './lessons.ts'

export function executeQuery(sql: SqlJsStatic, query: string): Result {
  const statement = query.trim().replace(/^(?:--[^\n]*(?:\n|$)\s*)+/, '').replace(/;\s*$/, '')
  if (!/^(SELECT|WITH)\b/i.test(statement) || statement.includes(';')) {
    throw new Error('Enter one SELECT or WITH query. Data changes are disabled.')
  }
  const db = new sql.Database()
  try {
    db.run(seed)
    db.run('PRAGMA query_only = ON')
    const prepared = db.prepare(statement)
    try {
      const columns = prepared.getColumnNames()
      const rows: Cell[][] = []
      while (prepared.step()) {
        if (rows.length >= 200) throw new Error('Result exceeds 200 rows. Add a filter or LIMIT.')
        const row = prepared.get()
        if (row.some(value => value instanceof Uint8Array)) throw new Error('Binary values are not supported.')
        rows.push(row as Cell[])
      }
      return { columns, rows }
    } finally { prepared.free() }
  } finally { db.close() }
}
