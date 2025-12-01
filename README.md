# Padel MMR League

A full-stack web application for tracking padel doubles matches and player ratings using an Elo-based MMR (Match Making Rating) system.

## 🎾 Features

- **Player Management**: Create and manage players with persistent ratings
- **Match Recording**: Register doubles matches with automatic MMR calculations
- **Live Leaderboard**: View ranked players sorted by current rating
- **Rating History**: Track each player's rating changes over time
- **Match History**: View detailed match history for each player

## 🛠️ Tech Stack

### Backend
- **Python 3.x** - Programming language
- **FastAPI** - Modern web framework for building APIs
- **SQLAlchemy** - ORM for database operations
- **SQLite** - Lightweight file-based database
- **Pydantic** - Data validation and serialization
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework

## 📁 Project Structure

```
padelLeague/
├── backend/              # FastAPI backend
│   ├── routers/         # API route handlers
│   │   ├── users.py     # User endpoints
│   │   ├── matches.py   # Match endpoints
│   │   └── leaderboard.py
│   ├── main.py          # FastAPI app entry point
│   ├── models.py        # SQLAlchemy database models
│   ├── schemas.py       # Pydantic request/response models
│   ├── database.py      # Database configuration
│   ├── mmr.py           # MMR calculation logic
│   ├── init_db.py       # Database initialization
│   ├── seed_data.py     # Demo data generator
│   └── requirements.txt # Python dependencies
├── frontend/             # React frontend
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable components
│   │   ├── api.ts       # API client
│   │   ├── App.tsx      # Root component
│   │   └── main.tsx     # Entry point
│   ├── package.json     # NPM dependencies
│   └── vite.config.ts   # Vite configuration
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites

- **Python 3.8+** installed
- **Node.js 16+** and npm installed
- Terminal/Command Prompt

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Initialize the database:**
   ```bash
   python -m backend.init_db
   ```

5. **[Optional] Seed with demo data:**
   ```bash
   python -m backend.seed_data
   ```
   This creates 8 demo players and 10 random matches for testing.

6. **Start the backend server:**
   ```bash
   uvicorn backend.main:app --reload
   ```
   The API will be available at **http://localhost:8000**
   
   - Interactive API docs: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

### Frontend Setup

1. **Open a new terminal and navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at **http://localhost:5173**

## 📖 Usage Guide

### Creating Players

1. Navigate to the **Players** page
2. Enter a player name in the form
3. Click **Create Player**
4. The player starts with a rating of 1000

### Recording a Match

1. Navigate to **New Match**
2. Select 4 different players (2 for Team A, 2 for Team B)
3. Select the winning team
4. Optionally enter the score (e.g., "6-4, 3-6, 10-8")
5. Click **Create Match**
6. View the rating changes for all 4 players

### Viewing the Leaderboard

1. Navigate to **Leaderboard** (home page)
2. See all players ranked by rating
3. Top 3 players are highlighted with medals 🥇🥈🥉
4. Click on any player name to view their details

### Player Details

1. Click on a player name from any list
2. View their current rating
3. See their rating history (all matches)
4. See their recent matches with win/loss indicators

## 🎮 MMR System Explained

The rating system uses an **Elo-based algorithm** adapted for doubles play:

### How It Works

1. **Starting Rating**: All players start at 1000
2. **Team Rating**: Average of both players' ratings
   ```
   Team Rating = (Player 1 Rating + Player 2 Rating) / 2
   ```

3. **Expected Score**: Probability of winning based on rating difference
   ```
   Expected = 1 / (1 + 10^((Opponent Rating - Team Rating) / 400))
   ```

4. **Rating Change**: Based on expected vs actual performance
   ```
   New Rating = Old Rating + K × (Actual - Expected)
   ```
   - K-factor = 24 (controls rating volatility)
   - Actual Score: 1.0 for win, 0.0 for loss

5. **Equal Distribution**: Rating change is split equally between teammates

### Example

Team A: Alice (1000) + Bob (1000) → Average: 1000
Team B: Charlie (1100) + Diana (1100) → Average: 1100

If Team A wins (upset):
- Team A expected to win: ~36%
- Team A gains more points for the unexpected win
- Team B loses more points for the unexpected loss

## 🔌 API Endpoints

### Users
- `POST /users/` - Create a new user
- `GET /users/` - List all users (optional: ?search=name)
- `GET /users/{id}` - Get user details
- `GET /users/{id}/history` - Get user's rating history

### Matches
- `POST /matches/` - Create a match and update ratings
- `GET /matches/` - List matches (optional: ?user_id=X&page=1&size=50)

### Leaderboard
- `GET /leaderboard/` - Get ranked player list

## 🧪 Testing the System

1. **Start both servers** (backend and frontend)
2. If you seeded data, you'll see 8 players with existing ratings
3. Try creating a new player
4. Record a match and watch ratings update
5. Check the leaderboard to see rankings change
6. View individual player pages to see their history

## 🔧 Development

### Backend Development

- **Database Location**: `backend/app.db` (SQLite file)
- **Reset Database**: Delete `app.db` and run `init_db.py` again
- **API Logs**: Visible in the terminal running uvicorn
- **CORS**: Configured to allow requests from localhost:5173 and localhost:3000

### Frontend Development

- **Hot Reload**: Vite auto-reloads on file changes
- **API Base URL**: Configured in `src/api.ts` (default: http://localhost:8000)
- **Styling**: Uses Tailwind CSS with custom component classes in `index.css`

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```
Built files will be in `frontend/dist/`

**Backend:**
For production deployment, use a production ASGI server and configure CORS appropriately.

## 📝 Notes

- **No Authentication**: This is a v1 system for a closed group. No login required.
- **Local Storage**: All data is stored in a local SQLite database file
- **Player Names**: Must be unique across the system
- **Match Validation**: All 4 players must exist and be different

## 🐛 Troubleshooting

**Backend won't start:**
- Check Python version (3.8+)
- Ensure virtual environment is activated
- Verify all dependencies are installed

**Frontend won't start:**
- Check Node.js version (16+)
- Delete `node_modules` and run `npm install` again
- Check for port conflicts (default: 5173)

**CORS errors:**
- Ensure backend is running on port 8000
- Check frontend is running on port 5173
- Verify CORS configuration in `backend/main.py`

**Database errors:**
- Delete `app.db` and reinitialize
- Check file permissions

## 📄 License

This is a private project for personal use.

## 🤝 Contributing

This is a closed-source project for a private group. If you're part of the group and want to suggest features, reach out!

---

Made with ❤️ for competitive padel players
