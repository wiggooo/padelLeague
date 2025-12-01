"""
MMR/Elo calculation logic for padel doubles matches.

This module implements an Elo-based rating system adapted for doubles play.
Team ratings are calculated as the average of both players' ratings.
Rating changes are distributed equally among team members.
"""


def calculate_expected_score(team_rating: float, opponent_rating: float) -> float:
    """
    Calculate the expected score for a team against an opponent.
    
    Args:
        team_rating: Average rating of the team
        opponent_rating: Average rating of the opponent team
        
    Returns:
        Expected score (probability of winning) between 0 and 1
    """
    return 1 / (1 + 10 ** ((opponent_rating - team_rating) / 400))


def update_players_after_match(
    a1_rating: float,
    a2_rating: float,
    b1_rating: float,
    b2_rating: float,
    winner_team: str,
    k: int = 24
) -> tuple[float, float, float, float]:
    """
    Calculate new ratings for all four players after a match.
    
    Args:
        a1_rating: Current rating of Team A Player 1
        a2_rating: Current rating of Team A Player 2
        b1_rating: Current rating of Team B Player 1
        b2_rating: Current rating of Team B Player 2
        winner_team: "A" or "B" indicating which team won
        k: K-factor controlling rating volatility (default 24)
        
    Returns:
        Tuple of (new_a1, new_a2, new_b1, new_b2) ratings
    """
    # Calculate team average ratings
    team_a_rating = (a1_rating + a2_rating) / 2
    team_b_rating = (b1_rating + b2_rating) / 2
    
    # Calculate expected scores
    expected_a = calculate_expected_score(team_a_rating, team_b_rating)
    expected_b = calculate_expected_score(team_b_rating, team_a_rating)
    
    # Actual scores
    if winner_team == "A":
        actual_a = 1.0
        actual_b = 0.0
    else:
        actual_a = 0.0
        actual_b = 1.0
    
    # Calculate new team ratings
    new_team_a_rating = team_a_rating + k * (actual_a - expected_a)
    new_team_b_rating = team_b_rating + k * (actual_b - expected_b)
    
    # Calculate deltas (equal distribution to both players)
    delta_a = new_team_a_rating - team_a_rating
    delta_b = new_team_b_rating - team_b_rating
    
    # Apply deltas to individual players
    new_a1 = a1_rating + delta_a
    new_a2 = a2_rating + delta_a
    new_b1 = b1_rating + delta_b
    new_b2 = b2_rating + delta_b
    
    return new_a1, new_a2, new_b1, new_b2
