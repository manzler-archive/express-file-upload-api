import { Router } from "express";
import { createClient } from "@supabase/supabase-js";
import multer from "multer";
import path from "path";
import { spawn } from "child_process";
import fs from "fs";

const upload = multer({ dest: "uploads/" });

const replayRouter = Router();

const supabase = createClient(
  "https://your-project.supabase.co",
  "public-anon-key"
);

replayRouter.post("/", upload.single("replay"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded.");

  const replayPath = path.resolve(req.file.path);

  const boxcars = spawn("./boxcars-cli", [replayPath]);

  let output = "";
  let errorOutput = "";

  boxcars.stdout.on("data", (data) => {
    output += data.toString();
  });

  boxcars.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  boxcars.on("close", async (code) => {
    console.log("boxcars-cli closed");
    fs.unlinkSync(replayPath);

    if (code !== 0) {
      console.error("boxcars-cli error:", errorOutput);
      return res.status(500).send("Failed to parse replay file.");
    }

    try {
      const jsonFilePath = path.resolve(
        "parsed_json",
        `${req.file.filename}.json`
      );

      fs.mkdirSync(path.dirname(jsonFilePath), { recursive: true });

      fs.writeFileSync(jsonFilePath, output);

      const replayJson = JSON.parse(output);

      const matchInfo = {
        id: replayJson.properties.Id,
        date: replayJson.properties.Date,
        blue_score: replayJson.properties.Team0Score,
        orange_score: replayJson.properties.Team1Score,
        map: replayJson.properties.MapName,
        duration: replayJson.properties.GameLength,
      };

      const { error: matchError } = await supabase
        .from("replays")
        .insert(matchInfo);

      if (matchError) {
        console.error("Supabase insert error:", matchError);
        return res.status(500).send("Failed to save match data.");
      }

      res.json({ success: true, match: matchInfo });
    } catch (e) {
      console.error("JSON parse error:", e);
      res.status(500).send("Failed to parse boxcars output.");
    }
  });
});

export default replayRouter;
