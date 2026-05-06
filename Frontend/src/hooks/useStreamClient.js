import { useState, useEffect } from "react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { initializeStreamClient, disconnectStreamClient } from "../utils/stream";
import { sessionApi } from "../api/sessions";

function useStreamClient(session, loadingSession, isHost, isParticipant) {
  const [streamClient, setStreamClient] = useState(null);
  const [call, setCall] = useState(null);
  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [isInitializingCall, setIsInitializingCall] = useState(true);

  useEffect(() => {
    let videoCall = null;
    let chatClientInstance = null;

    const initCall = async () => {
      // ❌ no session yet
      if (!session?.callId) return;

      // ❌ user is not part of this session
      if (!isHost && !isParticipant) return;

      // ❌ session already ended
      if (session.status === "completed") return;

      try {
        // 1️⃣ Get Stream token + user info from YOUR backend
        const { token, userId, userName } =
          await sessionApi.getStreamToken();

        // 2️⃣ Initialize Stream Video Client
        const client = await initializeStreamClient(
          {
            id: userId,       // MongoDB userId (string)
            name: userName,
          },
          token
        );

        setStreamClient(client);

        // 3️⃣ Join video call
        videoCall = client.call("default", session.callId);
        await videoCall.join({ create: true });
        setCall(videoCall);

        // 4️⃣ Initialize Stream Chat
        const apiKey = import.meta.env.VITE_STREAM_API_KEY;
        chatClientInstance = StreamChat.getInstance(apiKey);

        await chatClientInstance.connectUser(
          {
            id: userId,
            name: userName,
          },
          token
        );

        setChatClient(chatClientInstance);

        // 5️⃣ Join chat channel (same callId)
        const chatChannel = chatClientInstance.channel(
          "messaging",
          session.callId
        );

        await chatChannel.watch();
        setChannel(chatChannel);
      } catch (error) {
        toast.error("Failed to join video call");
        console.error("Error init call", error);
      } finally {
        setIsInitializingCall(false);
      }
    };

    if (session && !loadingSession) initCall();

    // 🧹 CLEANUP when component unmounts
    return () => {
      (async () => {
        try {
          if (videoCall) await videoCall.leave();
          if (chatClientInstance) await chatClientInstance.disconnectUser();
          await disconnectStreamClient();
        } catch (error) {
          console.error("Cleanup error:", error);
        }
      })();
    };
  }, [session, loadingSession, isHost, isParticipant]);

  return {
    streamClient,
    call,
    chatClient,
    channel,
    isInitializingCall,
  };
}

export default useStreamClient;
