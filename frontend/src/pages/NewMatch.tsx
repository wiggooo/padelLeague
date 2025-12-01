import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, User, CreateMatchRequest, PlayerRatingUpdate } from '../api';

const NewMatch = () => {
    const [players, setPlayers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [ratingUpdates, setRatingUpdates] = useState<PlayerRatingUpdate[] | null>(null);

    const navigate = useNavigate();

    const [formData, setFormData] = useState<CreateMatchRequest>({
        team_a_player1_id: 0,
        team_a_player2_id: 0,
        team_b_player1_id: 0,
        team_b_player2_id: 0,
        winner_team: 'A',
        score_raw: '',
    });

    useEffect(() => {
        loadPlayers();
    }, []);

    const loadPlayers = async () => {
        try {
            setLoading(true);
            const data = await api.getUsers();
            setPlayers(data);
        } catch (err) {
            setError('Failed to load players');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        const playerIds = [
            formData.team_a_player1_id,
            formData.team_a_player2_id,
            formData.team_b_player1_id,
            formData.team_b_player2_id,
        ];

        if (playerIds.some(id => id === 0)) {
            setError('Please select all four players');
            return;
        }

        const uniqueIds = new Set(playerIds);
        if (uniqueIds.size !== 4) {
            setError('All four players must be different');
            return;
        }

        try {
            setSubmitting(true);
            setError(null);
            const result = await api.createMatch(formData);
            setRatingUpdates(result.rating_updates || []);
        } catch (err: any) {
            setError(err.message || 'Failed to create match');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setFormData({
            team_a_player1_id: 0,
            team_a_player2_id: 0,
            team_b_player1_id: 0,
            team_b_player2_id: 0,
            winner_team: 'A',
            score_raw: '',
        });
        setRatingUpdates(null);
        setError(null);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    if (ratingUpdates) {
        return (
            <div>
                <h2 className="text-3xl font-bold mb-6">Match Created Successfully!</h2>

                <div className="card mb-6">
                    <h3 className="text-xl font-semibold mb-4">Rating Updates</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                        {ratingUpdates.map((update) => (
                            <div
                                key={update.user_id}
                                className="p-4 bg-gray-700 rounded-lg"
                            >
                                <div className="font-medium text-lg mb-2">{update.name}</div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">
                                        {Math.round(update.old_rating)}
                                    </span>
                                    <span className="text-2xl">→</span>
                                    <span className="text-green-400 text-xl font-bold">
                                        {Math.round(update.new_rating)}
                                    </span>
                                </div>
                                <div className={`text-center mt-2 font-medium ${update.delta >= 0 ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {update.delta >= 0 ? '+' : ''}{Math.round(update.delta)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3">
                    <button onClick={handleReset} className="btn-primary">
                        Create Another Match
                    </button>
                    <button onClick={() => navigate('/')} className="btn-secondary">
                        Go to Leaderboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">New Match</h2>

            {error && (
                <div className="mb-4 p-4 bg-red-600 rounded-lg text-white">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 md:grid-cols-2 mb-6">
                    {/* Team A */}
                    <div className="card">
                        <h3 className="text-xl font-semibold mb-4 text-blue-400">Team A</h3>

                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium">Player 1</label>
                            <select
                                value={formData.team_a_player1_id}
                                onChange={(e) => setFormData({ ...formData, team_a_player1_id: Number(e.target.value) })}
                                className="input-field"
                                required
                            >
                                <option value={0}>Select player...</option>
                                {players.map((player) => (
                                    <option key={player.id} value={player.id}>
                                        {player.name} (Rating: {Math.round(player.current_rating)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium">Player 2</label>
                            <select
                                value={formData.team_a_player2_id}
                                onChange={(e) => setFormData({ ...formData, team_a_player2_id: Number(e.target.value) })}
                                className="input-field"
                                required
                            >
                                <option value={0}>Select player...</option>
                                {players.map((player) => (
                                    <option key={player.id} value={player.id}>
                                        {player.name} (Rating: {Math.round(player.current_rating)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Team B */}
                    <div className="card">
                        <h3 className="text-xl font-semibold mb-4 text-red-400">Team B</h3>

                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium">Player 1</label>
                            <select
                                value={formData.team_b_player1_id}
                                onChange={(e) => setFormData({ ...formData, team_b_player1_id: Number(e.target.value) })}
                                className="input-field"
                                required
                            >
                                <option value={0}>Select player...</option>
                                {players.map((player) => (
                                    <option key={player.id} value={player.id}>
                                        {player.name} (Rating: {Math.round(player.current_rating)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium">Player 2</label>
                            <select
                                value={formData.team_b_player2_id}
                                onChange={(e) => setFormData({ ...formData, team_b_player2_id: Number(e.target.value) })}
                                className="input-field"
                                required
                            >
                                <option value={0}>Select player...</option>
                                {players.map((player) => (
                                    <option key={player.id} value={player.id}>
                                        {player.name} (Rating: {Math.round(player.current_rating)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Match Details */}
                <div className="card mb-6">
                    <h3 className="text-xl font-semibold mb-4">Match Details</h3>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium">Winner</label>
                        <div className="flex gap-4">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    value="A"
                                    checked={formData.winner_team === 'A'}
                                    onChange={(e) => setFormData({ ...formData, winner_team: e.target.value })}
                                    className="mr-2"
                                />
                                <span className="text-blue-400">Team A</span>
                            </label>
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    value="B"
                                    checked={formData.winner_team === 'B'}
                                    onChange={(e) => setFormData({ ...formData, winner_team: e.target.value })}
                                    className="mr-2"
                                />
                                <span className="text-red-400">Team B</span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium">
                            Score (optional)
                        </label>
                        <input
                            type="text"
                            value={formData.score_raw}
                            onChange={(e) => setFormData({ ...formData, score_raw: e.target.value })}
                            placeholder="e.g., 6-4, 3-6, 10-8"
                            className="input-field"
                        />
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Creating Match...' : 'Create Match'}
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className="btn-secondary"
                    >
                        Reset
                    </button>
                </div>
            </form>
        </div>
    );
};

export default NewMatch;
