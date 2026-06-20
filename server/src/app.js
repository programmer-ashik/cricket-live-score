import express from "express";
import cors from "cors";
import matchRoutes from "./routes/match.routes.js";
import scoreRoutes from "./routes/score.routes.js";
import tournamentRoutes from "./routes/tournament.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import playerRoutes from "./routes/player.routes.js";
import teamRoutes from "./routes/team.routes.js";
import testRoutes from "./routes/test.routes.js"; // Add this

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/scores", scoreRoutes);
app.use("/api/tournaments", tournamentRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/test", testRoutes); // Add test route

// ERROR HANDLER
app.use(errorMiddleware);

export default app;
