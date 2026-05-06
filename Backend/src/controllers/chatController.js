import { chatClient } from "../config/stream.js";

export async function getStreamToken(req, res) {
  try {
    const user = req.result;

    if (!user || !user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Stream requires STRING id
    const streamUserId = user._id.toString();

    // ✅ CORRECT METHOD
    const token = chatClient.createToken(streamUserId);

    res.status(200).json({
      token,
      userId: streamUserId,
      userName: user.firstName,
    });
  } catch (error) {
    console.error("Error in getStreamToken controller:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
