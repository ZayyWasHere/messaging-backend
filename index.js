const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const setupChatSockets = require('./sockets/chat');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Messaging Backend is Running ✅');
});

setupChatSockets(io, pool);

const PORT = process.env.PORT || 10000;
server.listen(PORT, () => {
  console.log(`✅ Messaging server running on port ${PORT}`);
});