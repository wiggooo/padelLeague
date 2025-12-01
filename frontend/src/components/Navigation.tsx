import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
    const location = useLocation();

    const isActive = (path: string) => {
        return location.pathname === path;
    };

    const linkClass = (path: string) => {
        const base = "px-4 py-2 rounded-lg transition-colors font-medium";
        return isActive(path)
            ? `${base} bg-blue-600 text-white`
            : `${base} text-gray-300 hover:bg-gray-800`;
    };

    return (
        <nav className="bg-gray-800 shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-2">
                        <span className="text-2xl">🎾</span>
                        <h1 className="text-xl font-bold">Padel MMR League</h1>
                    </div>
                    <div className="flex space-x-2">
                        <Link to="/" className={linkClass('/')}>
                            Leaderboard
                        </Link>
                        <Link to="/players" className={linkClass('/players')}>
                            Players
                        </Link>
                        <Link to="/new-match" className={linkClass('/new-match')}>
                            New Match
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
