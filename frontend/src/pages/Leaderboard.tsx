import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, LeaderboardEntry } from '../api';

const Leaderboard = () => {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await api.getLeaderboard();
            setLeaderboard(data);
        } catch (err) {
            setError('Failed to load leaderboard');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getMedalEmoji = (rank: number) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return '';
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card">
                <div className="text-red-400">{error}</div>
                <button onClick={loadLeaderboard} className="btn-primary mt-4">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Leaderboard</h2>
                <button onClick={loadLeaderboard} className="btn-secondary">
                    Refresh
                </button>
            </div>

            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="text-left py-3 px-4">Rank</th>
                                <th className="text-left py-3 px-4">Player</th>
                                <th className="text-right py-3 px-4">Rating</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaderboard.map((entry) => (
                                <tr
                                    key={entry.id}
                                    className="border-b border-gray-700 hover:bg-gray-700 transition-colors"
                                >
                                    <td className="py-3 px-4">
                                        <span className="text-xl">
                                            {getMedalEmoji(entry.rank)}
                                        </span>{' '}
                                        {entry.rank}
                                    </td>
                                    <td className="py-3 px-4">
                                        <Link
                                            to={`/players/${entry.id}`}
                                            className="text-blue-400 hover:text-blue-300 font-medium"
                                        >
                                            {entry.name}
                                        </Link>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <span className="text-lg font-bold text-green-400">
                                            {Math.round(entry.current_rating)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {leaderboard.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                            No players yet. Add some players to get started!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
