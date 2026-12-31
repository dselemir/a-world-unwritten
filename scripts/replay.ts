import { replay, orders } from '../engine/index.ts'

const name = process.argv[2] ?? 'Alderford'
const log = [orders(name), orders()]
console.log(JSON.stringify({ log, world: replay(log) }, null, 2))
