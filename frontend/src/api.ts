const API_BASE_URL = 'http://localhost:8000';

// Types
export interface User {
    id: number;
    name: string;
    current_rating: number;
    created_at?: string;
}

export interface Match {
    id: number;
    played_at: string;
    team_a_player1_id: number;
    team_a_player2_id: number;
    team_b_player1_id: number;
    team_b_player2_id: number;
    team_a_player1_name?: string;
    team_a_player2_name?: string;
    team_b_player1_name?: string;
    team_b_player2_name?: string;
    winner_team: string;
    score_raw?: string;
    rating_updates?: PlayerRatingUpdate[];
}

export interface PlayerRatingUpdate {
    user_id: number;
    name: string;
    old_rating: number;
    new_rating: number;
    delta: number;
}

export interface RatingHistory {
    id: number;
    match_id: number;
    played_at: string;
    old_rating: number;
    new_rating: number;
    delta: number;
    created_at: string;
}

export interface LeaderboardEntry {
    rank: number;
    id: number;
    name: string;
    current_rating: number;
}

export interface CreateUserRequest {
    name: string;
}

export interface CreateMatchRequest {
    team_a_player1_id: number;
    team_a_player2_id: number;
    team_b_player1_id: number;
    team_b_player2_id: number;
    winner_team: string;
    score_raw?: string;
}

// API Functions
export const api = {
    // Users
    async createUser(data: CreateUserRequest): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/users/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to create user');
        return response.json();
    },

    async getUsers(search?: string): Promise<User[]> {
        const url = new URL(`${API_BASE_URL}/users/`);
        if (search) url.searchParams.set('search', search);
        const response = await fetch(url.toString());
        if (!response.ok) throw new Error('Failed to fetch users');
        return response.json();
    },

    async getUser(id: number): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/users/${id}`);
        if (!response.ok) throw new Error('Failed to fetch user');
        return response.json();
    },

    async getUserHistory(id: number): Promise<RatingHistory[]> {
        const response = await fetch(`${API_BASE_URL}/users/${id}/history`);
        if (!response.ok) throw new Error('Failed to fetch user history');
        return response.json();
    },

    // Matches
    async createMatch(data: CreateMatchRequest): Promise<Match> {
        const response = await fetch(`${API_BASE_URL}/matches/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create match');
        }
        return response.json();
    },

    async getMatches(userId?: number, page = 1, size = 50): Promise<Match[]> {
        const url = new URL(`${API_BASE_URL}/matches/`);
        if (userId) url.searchParams.set('user_id', userId.toString());
        url.searchParams.set('page', page.toString());
        url.searchParams.set('size', size.toString());
        const response = await fetch(url.toString());
        if (!response.ok) throw new Error('Failed to fetch matches');
        return response.json();
    },

    // Leaderboard
    async getLeaderboard(): Promise<LeaderboardEntry[]> {
        const response = await fetch(`${API_BASE_URL}/leaderboard/`);
        if (!response.ok) throw new Error('Failed to fetch leaderboard');
        return response.json();
    },
};
