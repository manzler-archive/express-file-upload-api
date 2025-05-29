import { Router } from "express";
import { createClient } from "@supabase/supabase-js";
import multer from "multer";
import path from "path";
import { spawn } from "child_process";
import fs from "fs";
import jwt from "jsonwebtoken";

const upload = multer({ dest: "uploads/" });

const JWT_SECRET = process.env.SUPABASE_JWT_SECRET;

const replayRouter = Router();

const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No authorization header" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: "Invalid token", details: err.message });
  }
};

replayRouter.post(
  "/",
  authenticateUser,
  upload.single("replay"),
  async (req, res) => {
    if (!req.file) return res.status(400).send("No file uploaded.");

    const replayPath = path.resolve(req.file.path);

    try {
      const boxcars = spawn(
        process.env.NODE_ENV === "production"
          ? "./boxcars-linux-cli"
          : "./boxcars-cli",
        [replayPath]
      );

      let output = "";
      let errorOutput = "";

      boxcars.stdout.on("data", (data) => {
        output += data.toString();
      });

      boxcars.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      boxcars.on("close", async (code) => {
        fs.unlinkSync(replayPath);

        if (code !== 0) {
          console.error("boxcars-cli error:", errorOutput);
          return res.status(500).send("Failed to parse replay file.");
        }

        try {
          const replayJson = JSON.parse(output);

          const matchInfo = {
            id: replayJson.properties.Id,
            uploaded_by: req.user.sub,
            date: new Date(
              replayJson.properties.Date.replace(/-(\d{2})-(\d{2})$/, ":$1:$2")
            ).toISOString(),
            blue_score: replayJson.properties.Team0Score,
            orange_score: replayJson.properties.Team1Score,
            map: replayJson.properties.MapName,
            duration: replayJson.properties.TotalSecondsPlayed,
            match_type: replayJson.properties.MatchType,
            team_size: replayJson.properties.TeamSize,
          };

          const playerStatsArray = replayJson.properties.PlayerStats.map(
            (player) => ({
              replay_id: matchInfo.id,
              player_name: player.Name,
              platform: player.Platform.value,
              online_id: player.OnlineID,
              team: player.Team,
              score: player.Score,
              goals: player.Goals,
              assists: player.Assists,
              saves: player.Saves,
              shots: player.Shots,
            })
          );

          const userSupabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_ANON_KEY,
            {
              global: {
                headers: {
                  Authorization: `Bearer ${
                    req.headers.authorization.split(" ")[1]
                  }`,
                },
              },
            }
          );

          const { error: matchError } = await userSupabase
            .from("replays")
            .insert(matchInfo);

          if (matchError) {
            if (matchError.code === "23505") {
              return res.status(400).send("Replay already exists");
            }
            console.error("Supabase match insert error:", matchError);
            return res.status(500).send("Failed to save match data.");
          }

          const { error: statsError } = await userSupabase
            .from("player_stats")
            .insert(playerStatsArray);

          if (statsError) {
            console.error("Supabase player stats insert error:", statsError);
            return res.status(500).send("Failed to save player stats.");
          }

          res.status(200).send({
            id: matchInfo.id,
            message: "Replay uploaded successfully",
          });
        } catch (e) {
          console.error("JSON parse error:", e);
          res.status(500).send("Failed to parse boxcars output.");
        }
      });
    } catch (e) {
      console.error("Error:", e);
      res.status(500).send("Failed to parse replay file.");
    }
  }
);

export default replayRouter;
