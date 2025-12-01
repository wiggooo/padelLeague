import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, User } from '../api';

const Players = () => {
    const [players, setPlayers] = useState<User[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        loadPlayers();
    }, []);

    const loadPlayers = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await api.getUsers();
            setPlayers(data);
        } catch (err) {
            setError('Failed to load players');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePlayer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPlayerName.trim()) return;

        try {
            setCreating(true);
            setError(null);
            await api.createUser({ name: newPlayerName.trim() });
            setNewPlayerName('');
            setSuccessMessage(`Player "${newPlayerName}" created successfully!`);
            setTimeout(() => setSuccessMessage(null), 3000);
            await loadPlayers();
        } catch (err) {
            setError('Failed to create player. Name might already exist.');
            console.error(err);
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Players</h2>

            {/* Create Player Form */}
            <div className="card mb-6">
                <h3 className="text-xl font-semibold mb-4">Add New Player</h3>
                {successMessage && (
                    <div className="mb-4 p-3 bg-green-600 rounded-lg text-white">
                        {successMessage}
                    </div>
                )}
                {error && (
                    <div className="mb-4 p-3 bg-red-600 rounded-lg text-white">
                        {error}
                    </div>
                )}
                <form onSubmit={handleCreatePlayer} className="flex gap-3">
                    <input
                        type="text"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        placeholder="Player name"
                        className="input-field flex-1"
                        disabled={creating}
                    />
                    <button
                        type="submit"
                        disabled={creating || !newPlayerName.trim()}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {creating ? 'Creating...' : 'Create Player'}
                    </button>
                </form>
            </div>

            {/* Players List */}
            <div className="card">
                <h3 className="text-xl font-semibold mb-4">All Players</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="text-left py-3 px-4">Name</th>
                                <th className="text-right py-3 px-4">Current Rating</th>
                                <th className="text-right py-3 px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.map((player) => (
                                <tr
                                    key={player.id}
                                    className="border-b border-gray-700 hover:bg-gray-700 transition-colors"
                                >
                                    <td className="py-3 px-4 font-medium">{player.name}</td>
                                    <td className="py-3 px-4 text-right text-green-400">
                                        {Math.round(player.current_rating)}
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <Link
                                            to={`/players/${player.id}`}
                                            className="text-blue-400 hover:text-blue-300"
                                        >
                                            View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {players.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                            No players yet. Create one above!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Players;
