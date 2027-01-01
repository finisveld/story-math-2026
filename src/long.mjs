// Editorial inserts are already in their final positions in the source table.
import { all } from './edition.mjs'
export const inserts=all.filter(scene=>scene.extra)
