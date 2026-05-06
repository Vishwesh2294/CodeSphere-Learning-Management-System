import { StreamVideoClient } from "@stream-io/video-react-sdk";

const apiKey = import.meta.env.VITE_STREAM_API_KEY;

let client = null;

export const initializeStreamClient = async (userFromBackend, token) => {
  if (!userFromBackend || !token) {
    throw new Error("User or Stream token missing");
  }

  //  Normalize user for Stream
  const streamUser = {
    id: userFromBackend.userId,               // REQUIRED (string)
    name: userFromBackend.userName || "", // display name
  };

  // reuse client if same user
  if (client && client.user?.id === streamUser.id) {
    return client;
  }

  // disconnect previous client if different user
  if (client) {
    await disconnectStreamClient();
  }

  if (!apiKey) {
    throw new Error("VITE_STREAM_API_KEY is not provided");
  }

  client = new StreamVideoClient({
    apiKey,
    user: streamUser,
    token,
  });

  return client;
};

export const disconnectStreamClient = async () => {
  if (client) {
    try {
      await client.disconnectUser();
      client = null;
    } catch (error) {
      console.error("Error disconnecting Stream client:", error);
    }
  }
};
