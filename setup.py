"""
Setup script to initialize database and optionally seed demo data.
Run this from the project root: python setup.py
"""
import sys
import os

# Add the project directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.database import engine, Base
from backend.models import User, Match, RatingHistory
from backend.database import SessionLocal
from backend.mmr import update_players_after_match
from datetime import datetime, timedelta
import random


def init_database():
    """Create all database tables."""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Database tables created successfully!")


def seed_demo_data():
    """Populate database with demo data."""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(User).count() > 0:
            print("Database already contains data. Skipping seed.")
            return
        
        print("Seeding demo data...")
        
        # Create demo users
        users_data = [
            "Alice", "Bob", "Charlie", "Diana",
            "Eve", "Frank", "Grace", "Henry"
        ]
        
        users = []
        for name in users_data:
            user = User(name=name, current_rating=1000.0)
            db.add(user)
            users.append(user)
        
        db.commit()
        
        # Refresh to get IDs
        for user in users:
            db.refresh(user)
        
        print(f"✓ Created {len(users)} demo players")
        
        # Create some demo matches
        matches_to_create = 10
        print(f"Creating {matches_to_create} demo matches...")
        
        for i in range(matches_to_create):
            # Randomly select 4 different players
            selected = random.sample(users, 4)
            
            # Randomly determine winner
            winner = random.choice(["A", "B"])
            
            # Create match
            match = Match(
                team_a_player1_id=selected[0].id,
                team_a_player2_id=selected[1].id,
                team_b_player1_id=selected[2].id,
                team_b_player2_id=selected[3].id,
                winner_team=winner,
                score_raw=f"6-{random.randint(0, 4)}, 6-{random.randint(0, 4)}",
                played_at=datetime.utcnow() - timedelta(days=matches_to_create - i)
            )
            db.add(match)
            db.flush()
            
            # Calculate and update ratings
            a1_rating = selected[0].current_rating
            a2_rating = selected[1].current_rating
            b1_rating = selected[2].current_rating
            b2_rating = selected[3].current_rating
            
            new_a1, new_a2, new_b1, new_b2 = update_players_after_match(
                a1_rating, a2_rating, b1_rating, b2_rating, winner
            )
            
            # Update players and create history
            def update_player(player, old_rating, new_rating):
                delta = new_rating - old_rating
                player.current_rating = new_rating
                history = RatingHistory(
                    user_id=player.id,
                    match_id=match.id,
                    old_rating=old_rating,
                    new_rating=new_rating,
                    delta=delta
                )
                db.add(history)
            
            update_player(selected[0], a1_rating, new_a1)
            update_player(selected[1], a2_rating, new_a2)
            update_player(selected[2], b1_rating, new_b1)
            update_player(selected[3], b2_rating, new_b2)
        
        db.commit()
        print(f"✓ Created {matches_to_create} demo matches")
        print("✓ Seed data created successfully!")
        
    finally:
        db.close()


if __name__ == "__main__":
    print("=" * 50)
    print("Padel MMR - Database Setup")
    print("=" * 50)
    
    init_database()
    
    print("\nWould you like to seed demo data? (y/n): ", end="")
    response = input().strip().lower()
    
    if response == 'y':
        seed_demo_data()
    else:
        print("Skipping demo data seed.")
    
    print("\n" + "=" * 50)
    print("Setup complete!")
    print("=" * 50)
    print("\nNext steps:")
    print("1. Start backend: cd backend && uvicorn backend.main:app --reload")
    print("2. Start frontend: cd frontend && npm install && npm run dev")
