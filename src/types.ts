export interface Topic {
  id: string
  title: string
  section: string
  prereq: string[]
  codes: string[]
  numbers: number[]
  level: number
  intuition: string
  math: string
  formula: string
  example: string
  exam: string
  deep: string
  trap: string
  lab: string
  unit: string
}
export interface Task {
  id: string
  topic: string
  template: string
  text: string
  answer: number
  unit: string
  tolerance: number
  number: number
  difficulty: number
  seconds: number
  hints: string[]
  steps: string[]
  wrong?: { value: number; reason: string }[]
  illustration?: string
  source?: string
  spec?: number
  criteria?: string
  formula?: string
  skills?: string[]
}
