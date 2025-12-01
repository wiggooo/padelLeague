from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models, schemas
from ..database import get_db
from ..mmr import update_players_after_match

router = APIRouter(prefix="/matches", tags=["matches"])


@router.post("/", response_model=schemas.MatchResponse)
def create_match(match: schemas.MatchCreate, db: Session = Depends(get_db)):
    """Create a new match and update player ratings."""
    # Validate all players exist
    player_ids = [
        match.team_a_player1_id,
        match.team_a_player2_id,
        match.team_b_player1_id,
        match.team_b_player2_id
    ]
    
    # Check all players exist
    players = {}
    for player_id in player_ids:
        player = db.query(models.User).filter(models.User.id == player_id).first()
        if not player:
            raise HTTPException(status_code=404, detail=f"Player with id {player_id} not found")
        players[player_id] = player
    
    # Check all players are distinct
    if len(set(player_ids)) != 4:
        raise HTTPException(status_code=400, detail="All four players must be distinct")
    
    # Get current ratings
    a1_rating = players[match.team_a_player1_id].current_rating
    a2_rating = players[match.team_a_player2_id].current_rating
    b1_rating = players[match.team_b_player1_id].current_rating
    b2_rating = players[match.team_b_player2_id].current_rating
    
    # Calculate new ratings
    new_a1, new_a2, new_b1, new_b2 = update_players_after_match(
        a1_rating, a2_rating, b1_rating, b2_rating, match.winner_team
    )
    
    # Create match record
    db_match = models.Match(
        team_a_player1_id=match.team_a_player1_id,
        team_a_player2_id=match.team_a_player2_id,
        team_b_player1_id=match.team_b_player1_id,
        team_b_player2_id=match.team_b_player2_id,
        winner_team=match.winner_team,
        score_raw=match.score_raw
    )
    db.add(db_match)
    db.flush()  # Get the match ID
    
    # Update player ratings and create history entries
    rating_updates = []
    
    def update_player(player_id: int, old_rating: float, new_rating: float):
        player = players[player_id]
        delta = new_rating - old_rating
        player.current_rating = new_rating
        
        history = models.RatingHistory(
            user_id=player_id,
            match_id=db_match.id,
            old_rating=old_rating,
            new_rating=new_rating,
            delta=delta
        )
        db.add(history)
        
        rating_updates.append({
            "user_id": player_id,
            "name": player.name,
            "old_rating": old_rating,
            "new_rating": new_rating,
            "delta": delta
        })
    
    update_player(match.team_a_player1_id, a1_rating, new_a1)
    update_player(match.team_a_player2_id, a2_rating, new_a2)
    update_player(match.team_b_player1_id, b1_rating, new_b1)
    update_player(match.team_b_player2_id, b2_rating, new_b2)
    
    db.commit()
    db.refresh(db_match)
    
    return {
        "id": db_match.id,
        "played_at": db_match.played_at,
        "team_a_player1_id": db_match.team_a_player1_id,
        "team_a_player2_id": db_match.team_a_player2_id,
        "team_b_player1_id": db_match.team_b_player1_id,
        "team_b_player2_id": db_match.team_b_player2_id,
        "winner_team": db_match.winner_team,
        "score_raw": db_match.score_raw,
        "rating_updates": rating_updates
    }


@router.get("/", response_model=List[schemas.MatchListItem])
def list_matches(
    user_id: Optional[int] = None,
    page: int = 1,
    size: int = 50,
    db: Session = Depends(get_db)
):
    """List matches, optionally filtered by user participation."""
    query = db.query(models.Match)
    
    # Filter by user if specified
    if user_id:
        query = query.filter(
            (models.Match.team_a_player1_id == user_id) |
            (models.Match.team_a_player2_id == user_id) |
            (models.Match.team_b_player1_id == user_id) |
            (models.Match.team_b_player2_id == user_id)
        )
    
    # Pagination
    offset = (page - 1) * size
    matches = query.order_by(models.Match.played_at.desc()).offset(offset).limit(size).all()
    
    # Format response with player names
    result = []
    for match in matches:
        result.append({
            "id": match.id,
            "played_at": match.played_at,
            "team_a_player1_name": match.team_a_player1.name,
            "team_a_player2_name": match.team_a_player2.name,
            "team_b_player1_name": match.team_b_player1.name,
            "team_b_player2_name": match.team_b_player2.name,
            "winner_team": match.winner_team,
            "score_raw": match.score_raw
        })
    
    return result
