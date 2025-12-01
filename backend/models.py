from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    current_rating = Column(Float, default=1000.0, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    rating_history = relationship("RatingHistory", back_populates="user")


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    played_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    team_a_player1_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    team_a_player2_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    team_b_player1_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    team_b_player2_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    winner_team = Column(String, nullable=False)  # "A" or "B"
    score_raw = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    team_a_player1 = relationship("User", foreign_keys=[team_a_player1_id])
    team_a_player2 = relationship("User", foreign_keys=[team_a_player2_id])
    team_b_player1 = relationship("User", foreign_keys=[team_b_player1_id])
    team_b_player2 = relationship("User", foreign_keys=[team_b_player2_id])
    rating_history = relationship("RatingHistory", back_populates="match")


class RatingHistory(Base):
    __tablename__ = "rating_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=False)
    old_rating = Column(Float, nullable=False)
    new_rating = Column(Float, nullable=False)
    delta = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="rating_history")
    match = relationship("Match", back_populates="rating_history")
