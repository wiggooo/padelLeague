from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """Create a new user with default rating of 1000."""
    # Check if user with this name already exists
    existing_user = db.query(models.User).filter(models.User.name == user.name).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="User with this name already exists")
    
    db_user = models.User(name=user.name, current_rating=1000.0)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.get("/", response_model=List[schemas.UserListResponse])
def list_users(search: Optional[str] = None, db: Session = Depends(get_db)):
    """List all users, optionally filtered by name substring."""
    query = db.query(models.User)
    if search:
        query = query.filter(models.User.name.contains(search))
    users = query.all()
    return users


@router.get("/{user_id}", response_model=schemas.UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Get a specific user by ID."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/{user_id}/history", response_model=List[schemas.RatingHistoryResponse])
def get_user_history(user_id: int, db: Session = Depends(get_db)):
    """Get rating history for a specific user, most recent first."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    history = (
        db.query(models.RatingHistory)
        .filter(models.RatingHistory.user_id == user_id)
        .order_by(models.RatingHistory.created_at.desc())
        .all()
    )
    
    # Enrich with match played_at date
    result = []
    for entry in history:
        match = db.query(models.Match).filter(models.Match.id == entry.match_id).first()
        result.append({
            "id": entry.id,
            "match_id": entry.match_id,
            "played_at": match.played_at if match else entry.created_at,
            "old_rating": entry.old_rating,
            "new_rating": entry.new_rating,
            "delta": entry.delta,
            "created_at": entry.created_at
        })
    
    return result
