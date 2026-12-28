import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { executeQuery } from './sql'

const engine = initSqlJs({ locateFile: () => wasmUrl })
self.onmessage = async (event: MessageEvent<string>) => {
  try {
    const sql = await engine
    self.postMessage({ result: executeQuery(sql, event.data) })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) })
  }
}
