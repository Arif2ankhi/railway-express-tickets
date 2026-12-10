import { Router } from "express";
import { attachUser } from "../identity/auth.middleware.ts";
import { reply } from "./chat.service.ts";

export const chatRouter = Router();

// Public route: anonymous users get FAQ answers, signed-in users additionally
// get their own booking/payment data through the assistant's tools.
chatRouter.post(["/general", "/messages"], attachUser, async (req, res) => {
  const message = typeof req.body?.message === "string"
    ? req.body.message.trim()
    : typeof req.body?.chat === "string"
      ? req.body.chat.trim()
      : "";
  const previousInteractionId =
    typeof req.body?.previousInteractionId === "string" ? req.body.previousInteractionId : undefined;

  if (!message) {
    res.status(400).send({ message: "Chat message is required." });
    return;
  }

  if (message.length > 1000) {
    res.status(400).send({ message: "Please keep your message under 1000 characters." });
    return;
  }

  try {
    const answer = await reply({ message, user: req.user, previousInteractionId });
    res.send(answer);
  } catch (error) {
    console.error("Chat request failed:", error);
    res.status(502).send({ message: "The assistant is unavailable right now." });
  }
});
