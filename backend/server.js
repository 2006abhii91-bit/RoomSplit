require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '50kb' }));
for (const name of ['auth', 'group', 'expense', 'balance', 'settlement']) {
  app.use(`/api/${name === 'auth' ? name : name + 's'}`, require(`./routes/${name}Routes`));
}
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`RoomSplit API on :${PORT}`)))
  .catch((e) => { console.error(e.message); process.exit(1); });
