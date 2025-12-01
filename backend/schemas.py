from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


# User schemas
class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)


class UserResponse(BaseModel):
    id: int
    name: str
    current_rating: float
    created_at: datetime

    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    id: int
    name: str
    current_rating: float

    class Config:
        from_attributes = True


# Match schemas
class MatchCreate(BaseModel):
    team_a_player1_id: int
    team_a_player2_id: int
    team_b_player1_id: int
    team_b_player2_id: int
    winner_team: str = Field(..., pattern="^(A|B)$")
    score_raw: Optional[str] = None


class PlayerRatingUpdate(BaseModel):
    user_id: int
    name: str
    old_rating: float
    new_rating: float
    delta: float


class MatchResponse(BaseModel):
    id: int
    played_at: datetime
    team_a_player1_id: int
    team_a_player2_id: int
    team_b_player1_id: int
    team_b_player2_id: int
    winner_team: str
    score_raw: Optional[str]
    rating_updates: list[PlayerRatingUpdate]

    class Config:
        from_attributes = True


class MatchListItem(BaseModel):
    id: int
    played_at: datetime
    team_a_player1_name: str
    team_a_player2_name: str
    team_b_player1_name: str
    team_b_player2_name: str
    winner_team: str
    score_raw: Optional[str]


# Rating history schemas
class RatingHistoryResponse(BaseModel):
    id: int
    match_id: int
    played_at: datetime
    old_rating: float
    new_rating: float
    delta: float
    created_at: datetime

    class Config:
        from_attributes = True


# Leaderboard schemas
class LeaderboardEntry(BaseModel):
    rank: int
    id: int
    name: str
    current_rating: float

    class Config:
        from_attributes = True
