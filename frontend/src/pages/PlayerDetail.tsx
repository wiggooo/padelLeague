import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, User, RatingHistory, Match } from '../api';

const PlayerDetail = () => {
    const { id } = useParams<{ id: string }>();
    const [player, setPlayer] = useState<User | null>(null);
    const [history, setHistory] = useState<RatingHistory[]>([]);
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (id) {
            loadPlayerData(Number(id));
        }
    }, [id]);

    const loadPlayerData = async (playerId: number) => {
        try {
            setLoading(true);
            setError(null);
            const [playerData, historyData, matchesData] = await Promise.all([
                api.getUser(playerId),
                api.getUserHistory(playerId),
                api.getMatches(playerId),
            ]);
            setPlayer(playerData);
            setHistory(historyData);
            setMatches(matchesData);
        } catch (err) {
            setError('Failed to load player data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    if (error || !player) {
        return (
            <div className="card">
                <div className="text-red-400">{error || 'Player not found'}</div>
                <Link to="/players" className="btn-primary mt-4 inline-block">
                    Back to Players
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6">
                <Link to="/players" className="text-blue-400 hover:text-blue-300 mb-4 inline-block">
                    ← Back to Players
                </Link>
            </div>

            {/* Player Info */}
            <div className="card mb-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-bold mb-2">{player.name}</h2>
                        <p className="text-gray-400">Player ID: {player.id}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-400 mb-1">Current Rating</div>
                        <div className="text-4xl font-bold text-green-400">
                            {Math.round(player.current_rating)}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Rating History */}
                <div className="card">
                    <h3 className="text-xl font-semibold mb-4">Rating History</h3>
                    {history.length > 0 ? (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {history.map((entry) => (
                                <div
                                    key={entry.id}
                                    className="p-3 bg-gray-700 rounded-lg"
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm text-gray-400">
                                            {new Date(entry.played_at).toLocaleDateString()}
                                        </span>
                                        <span className={`font-medium ${entry.delta >= 0 ? 'text-green-400' : 'text-red-400'
                                            }`}>
                                            {entry.delta >= 0 ? '+' : ''}{Math.round(entry.delta)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>{Math.round(entry.old_rating)}</span>
                                        <span>→</span>
                                        <span className="font-bold">{Math.round(entry.new_rating)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-gray-400 text-center py-4">
                            No match history yet
                        </div>
                    )}
                </div>

                {/* Recent Matches */}
                <div className="card">
                    <h3 className="text-xl font-semibold mb-4">Recent Matches</h3>
                    {matches.length > 0 ? (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {matches.map((match) => {
                                const isTeamA = match.team_a_player1_id === player.id || match.team_a_player2_id === player.id;
                                const won = (isTeamA && match.winner_team === 'A') || (!isTeamA && match.winner_team === 'B');

                                return (
                                    <div
                                        key={match.id}
                                        className={`p-3 rounded-lg ${won ? 'bg-green-900 bg-opacity-30' : 'bg-red-900 bg-opacity-30'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm text-gray-400">
                                                {new Date(match.played_at).toLocaleDateString()}
                                            </span>
                                            <span className={`font-bold ${won ? 'text-green-400' : 'text-red-400'
                                                }`}>
                                                {won ? 'WON' : 'LOST'}
                                            </span>
                                        </div>
                                        <div className="text-sm">
                                            <div className="mb-1">
                                                <span className="font-medium text-blue-400">Team A:</span>{' '}
                                                {match.team_a_player1_name}, {match.team_a_player2_name}
                                            </div>
                                            <div>
                                                <span className="font-medium text-red-400">Team B:</span>{' '}
                                                {match.team_b_player1_name}, {match.team_b_player2_name}
                                            </div>
                                            {match.score_raw && (
                                                <div className="text-gray-400 mt-1">
                                                    Score: {match.score_raw}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-gray-400 text-center py-4">
                            No matches yet
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlayerDetail;
