import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Leaderboard from './pages/Leaderboard';
import Players from './pages/Players';
import NewMatch from './pages/NewMatch';
import PlayerDetail from './pages/PlayerDetail';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-900 text-white">
                <Navigation />
                <main className="container mx-auto px-4 py-8">
                    <Routes>
                        <Route path="/" element={<Leaderboard />} />
                        <Route path="/players" element={<Players />} />
                        <Route path="/players/:id" element={<PlayerDetail />} />
                        <Route path="/new-match" element={<NewMatch />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
