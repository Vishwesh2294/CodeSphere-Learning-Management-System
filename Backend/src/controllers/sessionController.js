import { chatClient, streamClient } from "../config/stream.js";
import Session from "../models/Session.js";

/**
 * CREATE SESSION
 * Host creates a new coding/video session
 */
export async function createSession(req, res) {
  try {
    const { problem, difficulty } = req.body;

    // 🔑 Authenticated user (from your middleware)
    const user = req.result;
    const userId = user._id;
    const streamUserId = userId.toString();

    if (!problem || !difficulty) {
      return res.status(400).json({
        message: "Problem and difficulty are required",
      });
    }

    // Generate unique Stream call ID
    const callId = `session_${Date.now()}_${Math.random()
      .toString(36)
      .substring(7)}`;

    // Create session in DB
    const session = await Session.create({
      problem,
      difficulty,
      host: userId,
      callId,
    });

    // Create Stream video call
    await streamClient.video
      .call("default", callId)
      .getOrCreate({
        data: {
          created_by_id: streamUserId,
          custom: {
            problem,
            difficulty,
            sessionId: session._id.toString(),
          },
        },
      });

    // Create Stream chat channel
    const channel = chatClient.channel("messaging", callId, {
      name: `${problem} Session`,
      created_by_id: streamUserId,
      members: [streamUserId],
    });

    await channel.create();

    res.status(201).json({ session });
  } catch (error) {
    console.log("Error in createSession:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * GET ACTIVE SESSIONS
 */
export async function getActiveSessions(_, res) {
  try {
    const sessions = await Session.find({ status: "active" })
      .populate("host", "firstName emailId")
      .populate("participant", "firstName emailId")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getActiveSessions:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * GET USER'S RECENT SESSIONS
 */
export async function getMyRecentSessions(req, res) {
  try {
    const userId = req.result._id;

    const sessions = await Session.find({
      status: "completed",
      $or: [{ host: userId }, { participant: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getMyRecentSessions:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * GET SESSION BY ID
 */
export async function getSessionById(req, res) {
  try {
    const { id } = req.params;

    const session = await Session.findById(id)
      .populate("host", "firstName emailId")
      .populate("participant", "firstName emailId");

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({ session });
  } catch (error) {
    console.log("Error in getSessionById:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * JOIN SESSION
 */
export async function joinSession(req, res) {
  try {
    const { id } = req.params;

    const user = req.result;
    const userId = user._id;
    const streamUserId = userId.toString();

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.status !== "active") {
      return res.status(400).json({
        message: "Cannot join a completed session",
      });
    }

    if (session.host.toString() === userId.toString()) {
      return res.status(400).json({
        message: "Host cannot join their own session as participant",
      });
    }

    if (session.participant) {
      return res.status(409).json({ message: "Session is full" });
    }

    session.participant = userId;
    await session.save();

    // Add user to Stream chat channel
    const channel = chatClient.channel("messaging", session.callId);
    await channel.addMembers([streamUserId]);

    res.status(200).json({ session });
  } catch (error) {
    console.log("Error in joinSession:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * END SESSION
 */
export async function endSession(req, res) {
  try {
    const { id } = req.params;
    const userId = req.result._id;

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Only the host can end the session",
      });
    }

    if (session.status === "completed") {
      return res.status(400).json({
        message: "Session is already completed",
      });
    }

    // Delete Stream video call
    const call = streamClient.video.call("default", session.callId);
    await call.delete({ hard: true });

    // Delete Stream chat channel
    const channel = chatClient.channel("messaging", session.callId);
    await channel.delete();

    session.status = "completed";
    await session.save();

    res.status(200).json({
      session,
      message: "Session ended successfully",
    });
  } catch (error) {
    console.log("Error in endSession:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
