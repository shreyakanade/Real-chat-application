import { useEffect, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import ChatWindow from './components/ChatWindow';
import './App.css';

const STORAGE_KEY = 'chat-username';

function App() {
  // Persist the username across refreshes so rejoining the chat after a
  // reload doesn't require logging in again (message history is still
  // loaded fresh from the backend either way).
  const [username, setUsername] = useState(() => localStorage.getItem(STORAGE_KEY) || '');

  useEffect(() => {
    if (username) {
      localStorage.setItem(STORAGE_KEY, username);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [username]);

  if (!username) {
    return <LoginScreen onLogin={setUsername} />;
  }

  return <ChatWindow username={username} onLogout={() => setUsername('')} />;
}

export default App;
