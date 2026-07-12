import { useState } from 'react';

export default function MessageInput({ onSend, onTyping, disabled }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  function handleChange(e) {
    setText(e.target.value);
    onTyping(e.target.value.length > 0);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    const result = await onSend(trimmed);
    setSending(false);

    if (result && result.success) {
      setText('');
      onTyping(false);
    }
    // On failure we intentionally keep the text so the user can retry
    // without retyping it (graceful error handling).
  }

  return (
    <form className="message-input-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={disabled ? 'Connecting…' : 'Type a message'}
        value={text}
        onChange={handleChange}
        disabled={disabled}
        maxLength={2000}
      />
      <button type="submit" disabled={disabled || sending || !text.trim()}>
        Send
      </button>
    </form>
  );
}
