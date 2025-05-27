import express from "express";
import dotenv from "dotenv";
import replayRouter from "./routes/replay.routes.js";

dotenv.config();

const { PORT } = process.env;

const app = express();

app.use("/api/v1/replays", replayRouter);

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
