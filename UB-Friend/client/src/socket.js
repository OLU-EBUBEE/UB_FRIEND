import { io } from 'socket.io-client';
// one connection reused by HostLive and JoinLive
const socket = io('http://localhost:5000/live');   // same origin/port as Flask
export default socket;
