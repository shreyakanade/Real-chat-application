import { useState } from 'react';
import { login } from '../api/chatApi';

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    setLoading(true);
    try {
      const data = await login(username);
      onLogin(data.username);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>💬 Realtime Chat</h1>
        <p className="login-subtitle">Pick a username to join the conversation</p>
        <input
          autoFocus
          type="text"
          placeholder="e.g. shreya_k"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={20}
        />
        {error && <p className="login-error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Joining…' : 'Join chat'}
        </button>
      </form>
    </div>
  );
}
