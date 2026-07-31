export interface Player {
  turn: number
  lives: number
  gold: number
  level: number
  score: number
}

export interface Reputation {
  people: number
  state: number
  underworld: number
}

export interface Provision {
  id: string
  name: string
  cost: number
}

export interface EncryptedTask {
  type: number
  id: string
  description: string
  difficulty: string
}

export interface Task {
  id: string
  description: string
  reward: number
  expiresIn: number
  difficulty: string
  difficultyOrder: number
  encrypted: EncryptedTask | null
}

export interface Suggestion {
  action: 'solve' | 'buy' | 'investigate'
  taskId?: string
  provisionId?: string
}

export interface GameStartResponse {
  gameId: string
  player: Player
  tasks: Task[]
  provisions: Provision[]
  oracle: string | null
  suggestion: Suggestion | null
}

export interface InvestigateResponse {
  reputation: Reputation
  player: Player
  tasks: Task[]
  suggestion: Suggestion | null
}

export interface SolveTaskResponse {
  success: boolean
  message: string
  player: Player
  tasks: Task[]
  suggestion: Suggestion | null
}

export interface BuyProvisionResponse {
  success: boolean
  player: Player
  tasks: Task[]
  suggestion: Suggestion | null
}

export interface GameStatusResponse {
  gameId: string
  player: Player
  tasks: Task[]
  provisions: Provision[]
  reputation: Reputation | null
  gameOver: boolean
  oracle: string | null
  suggestion: Suggestion | null
}
