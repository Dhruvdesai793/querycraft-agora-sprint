export type Cell = string | number | null
export type Result = { columns: string[]; rows: Cell[][] }

export const seed = `
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER, stock INTEGER);
INSERT INTO products VALUES
(1,'Coffee Beans','Pantry',180,8),(2,'Green Tea','Pantry',95,22),
(3,'Rice Crackers','Snacks',45,6),(4,'Mango Juice','Drinks',55,9),(5,'Coconut Water','Drinks',65,18);
CREATE TABLE sales (id INTEGER PRIMARY KEY, product_id INTEGER, quantity INTEGER);
INSERT INTO sales VALUES (1,1,3),(2,2,4),(3,3,8),(4,4,5),(5,5,2),(6,1,2),(7,3,4),(8,4,3);
`

export const schema = [
  { name: 'products', columns: ['id', 'name', 'category', 'price', 'stock'] },
  { name: 'sales', columns: ['id', 'product_id', 'quantity'] },
]

export const lessons = [
  {
    id: 'stock', skill: 'Filtering', title: 'Find low-stock products',
    objective: 'The store manager needs to reorder products with fewer than 10 units left. Return their name and stock, sorted by stock from lowest to highest.',
    hint: 'Use WHERE stock < 10 to filter rows, then ORDER BY stock to sort them.',
    starter: '-- Find products with fewer than 10 units in stock\nSELECT name, stock\nFROM products\n',
    expected: [['Rice Crackers', 6], ['Coffee Beans', 8], ['Mango Juice', 9]],
    ordered: true,
  },
  {
    id: 'units', skill: 'Aggregation', title: 'Rank best sellers',
    objective: 'Find the three products with the most units sold. Return product_id and total units, ordered by units descending, then product_id ascending.',
    hint: 'Group sales by product_id, sum quantity, and use ORDER BY and LIMIT 3.',
    starter: '-- Rank products by units sold\nSELECT product_id, SUM(quantity) AS units\nFROM sales\n',
    expected: [[3, 12], [4, 8], [1, 5]],
    ordered: true,
  },
  {
    id: 'revenue', skill: 'Joins', title: 'Analyze category revenue',
    objective: 'Join products and sales to calculate revenue by category. Return category and revenue (quantity × price), sorted by revenue descending. Prices are in thousands of VND.',
    hint: 'Join sales.product_id to products.id, then SUM(quantity * price) and GROUP BY category.',
    starter: '-- Calculate revenue by category\nSELECT p.category, SUM(s.quantity * p.price) AS revenue\nFROM sales s\n',
    expected: [['Pantry', 1280], ['Drinks', 570], ['Snacks', 540]],
    ordered: true,
  },
] as const

export function matchesResult(actual: Cell[][], expected: readonly (readonly Cell[])[], ordered: boolean): boolean {
  if (actual.length !== expected.length) return false
  const encode = (row: readonly Cell[]) => JSON.stringify(row)
  const left = actual.map(encode)
  const right = expected.map(encode)
  if (!ordered) { left.sort(); right.sort() }
  return left.every((row, index) => row === right[index])
}

export type Attempt = { lessonId: string; passed: boolean; at: string }
export type Progress = { completed: string[]; attempts: Attempt[] }

export function readProgress(raw: string | null): Progress {
  const empty: Progress = { completed: [], attempts: [] }
  if (!raw) return empty
  try {
    const value = JSON.parse(raw)
    if (!value || !Array.isArray(value.completed) || !Array.isArray(value.attempts)) return empty
    const ids = new Set<string>(lessons.map(lesson => lesson.id))
    return {
      completed: [...new Set<string>(value.completed.filter((id: unknown) => typeof id === 'string' && ids.has(id)))],
      attempts: value.attempts.filter((a: Attempt) => a && ids.has(a.lessonId) && typeof a.passed === 'boolean' && typeof a.at === 'string').slice(-100),
    }
  } catch { return empty }
}
