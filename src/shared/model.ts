// Model types shared by the daemon and the pages (design D4).
export type CallStatus = 'running' | 'done' | 'failed'

export interface Call {
  id: string
  name: string
  label: string
  status: CallStatus
  inRef?: string
  outRef?: string
  inBytes: number
  outBytes: number
}

export type Item = { kind: 'text'; md: string } | { kind: 'tools'; calls: Call[] }

export interface Turn {
  n: number
  rev: number
  sealed: boolean
  prompt: string
  items: Item[]
  failed: boolean
}
