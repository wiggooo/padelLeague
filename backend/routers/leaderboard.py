from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])


@router.get("/", response_model=List[schemas.LeaderboardEntry])
def get_leaderboard(db: Session = Depends(get_db)):
    """Get leaderboard sorted by current rating (descending)."""
    users = db.query(models.User).order_by(models.User.current_rating.desc()).all()
    
    leaderboard = []
    for rank, user in enumerate(users, start=1):
        leaderboard.append({
            "rank": rank,
            "id": user.id,
            "name": user.name,
            "current_rating": user.current_rating
        })
    
    return leaderboard
