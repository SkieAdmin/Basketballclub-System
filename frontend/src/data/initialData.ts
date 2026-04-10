export interface Player {
    id: string
    firstName: string
    lastName: string
    position: string
    number: number
    teamId: string
    image: string
}

export interface Team {
    id: string
    team_id: string
    name: string
    players: number
    championships: number
    primaryColor: string
    logo?: string
}

// Initializing as empty so it fetches from the real database
export const INITIAL_TEAMS: Team[] = []
export const INITIAL_PLAYERS: Player[] = []
