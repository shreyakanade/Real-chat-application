import { io } from 'socket.io-client';
import { SERVER_URL } from '../config';

// A single shared socket instance for the whole app. autoConnect is
// disabled so we only open the connection once the user has "logged in"
// with a username (see useChatSocket hook).
export const socket = io(SERVER_URL, {
  autoConnect: false,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});
