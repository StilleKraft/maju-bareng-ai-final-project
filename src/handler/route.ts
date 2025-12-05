import { Router } from "express";
import chatRouter from "./chat/route.ts";

const router = Router();

router.get("/ping", (req, res) => {
  return res.status(200).json({ message: "pong" });
});

// AI Routes
router.use("/", chatRouter);

export default router;
