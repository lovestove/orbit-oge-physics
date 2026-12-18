import { electric } from './course/electric'
import { lesson, problem, type Lesson } from './course/model'
export type { Topic,Task } from './types'

import { base } from './course/base'
import { mechanics } from './course/mechanics'
import { thermal } from './course/thermal'
import { modern } from './course/modern'
import { experiments } from './course/experiments'
const rows:Lesson[]=[...base,...mechanics,...thermal,...electric,...modern,...experiments]
const byId=new Map(rows.map(row=>[row[0],row]))
export const topics=rows.map(lesson)
export function generate(id:string,seed:number,difficulty:number){
  const row=byId.get(id)
  if(!row) throw new Error('Неизвестная тема '+id)
  return problem(row,seed,difficulty)
}
