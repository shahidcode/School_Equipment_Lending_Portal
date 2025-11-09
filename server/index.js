import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import verifyToken from './middleware/verifyToken.js';
import authRoutes from './routes/auth.js';
import equipmentRoutes from "./routes/equipment.js";
import dashboardRoutes from "./routes/dashboard.js";
import borrowRoutes from "./routes/borrow.js";
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
const PORT = process.env.PORT || 8080;

app.get('/api/protected', verifyToken, (req, res) => {
  res.json({ message: `Welcome ${req.user.email}!`, user: req.user });
});

app.use('/api/auth', authRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/borrow", borrowRoutes);


app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
