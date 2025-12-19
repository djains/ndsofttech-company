import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';  
import connectDB from './src/config/dbConfig.js';
import rewardsRoutes from './src/modules/dailyRewards/routes/rewards.routes.js';
import profileRoutes from './src/modules/profileBackend/routes/profile.routes.js';
import battleRoutes from './src/modules/BattleBackend/route/battleRoutes.js';
import stacknftRoutes from './src/modules/StackScreen/routes/stacknftRoutes.js';
import missionRoutes from './src/modules/MissionsBackend/routes/mission.routes.js';
import authRoutes from './src/modules/authentication/routes/auth.routes.js';
import leaderboardRoutes from './src/modules/leaderboard/routes/leaderboard.routes.js';
import stakesRoutes from './src/modules/stakenft/routes/stakes.routes.js';
import tokenStakesRoutes from './src/modules/stakenft/routes/tokenStakes.routes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev')); // morgan-used

connectDB();

// Routes
app.use('/api', rewardsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/battle', battleRoutes);
app.use('/api', stacknftRoutes);
app.use('/api', missionRoutes);
app.use('/api', authRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api', stakesRoutes);
app.use('/api', tokenStakesRoutes);


app.get('/', (req, res) => {
  res.json({ message: 'AOSX Backend API is running 🟢' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port: ${PORT}`);
});

export default app;

