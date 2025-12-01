from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import users, matches, leaderboard

app = FastAPI(
    title="Padel MMR API",
    description="API for managing padel matches and player ratings",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(users.router)
app.include_router(matches.router)
app.include_router(leaderboard.router)


@app.get("/")
def root():
    return {
        "message": "Padel MMR API",
        "version": "1.0.0",
        "docs": "/docs"
    }
