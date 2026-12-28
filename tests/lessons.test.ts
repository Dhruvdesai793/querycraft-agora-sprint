import test from 'node:test'
import assert from 'node:assert/strict'
import initSqlJs from 'sql.js'
import { lessons, matchesResult, readProgress } from '../src/lessons.ts'
import { executeQuery } from '../src/sql.ts'

test('result comparison respects order and duplicate rows', () => {
  assert.equal(matchesResult([[2], [1]], [[1], [2]], false), true)
  assert.equal(matchesResult([[2], [1]], [[1], [2]], true), false)
  assert.equal(matchesResult([[1], [1]], [[1], [2]], false), false)
})

test('progress handles invalid data and filters unknown lessons', () => {
  assert.deepEqual(readProgress('{'), { completed: [], attempts: [] })
  assert.deepEqual(readProgress('{"completed":["stock","bad","stock"],"attempts":[]}').completed, ['stock'])
})

test('all three mission answers run against the actual SQLite dataset', async () => {
  const sql = await initSqlJs()
  const answers = [
    'SELECT name, stock FROM products WHERE stock < 10 ORDER BY stock',
    'SELECT product_id, SUM(quantity) FROM sales GROUP BY product_id ORDER BY SUM(quantity) DESC, product_id LIMIT 3',
    'SELECT p.category, SUM(s.quantity * p.price) FROM sales s JOIN products p ON s.product_id = p.id GROUP BY p.category ORDER BY SUM(s.quantity * p.price) DESC',
  ]
  lessons.forEach((lesson, index) => {
    const result = executeQuery(sql, answers[index])
    assert.equal(matchesResult(result.rows, lesson.expected, lesson.ordered), true, lesson.id)
  })
  assert.throws(() => executeQuery(sql, 'DELETE FROM products'), /SELECT/)
  assert.throws(() => executeQuery(sql, 'SELECT 1; DELETE FROM products'), /one SELECT/)
  assert.throws(() => executeQuery(sql, 'WITH x AS (SELECT 1) DELETE FROM products'), /readonly/i)
  assert.throws(() => executeQuery(sql, 'SELECT missing FROM products'), /no such column/)
})
