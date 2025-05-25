import { Router } from "express";

const replayRouter = Router();

replayRouter.post("/", (req, res) => {
  res.send("Post");
});

replayRouter.get("/", (req, res) => {
  res.send("Get");
});

export default replayRouter;
