import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";

console.log("SessionPage mounted");
import {
  useJoinSession,
  useEndSession,
  useSessionById,
} from "../hooks/useSessions";

import useStreamClient from "../hooks/useStreamClient";

import VideoCallUI from "../components/VideoCallUI";
import Navbar from "../components/Navbar";

function SessionPage() {
  const navigate = useNavigate();
  const { id: sessionId } = useParams();

  // ✅ YOUR auth (Redux, NOT Clerk)
  const { user } = useSelector((state) => state.auth);

  // Fetch session from backend
  const {
    data: sessionData,
    isLoading: loadingSession,
  } = useSessionById(sessionId);

  const session = sessionData?.session;

  // Join session mutation
  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();

  // =============================
  // Role checks (MongoDB _id based)
  // =============================
  const isHost =
    session?.host?._id && user?._id === session.host._id;

  const isParticipant =
    session?.participant?._id && user?._id === session.participant._id;

  // =============================
  // Stream Video + Chat Client
  // =============================
  const {
  call,
  chatClient,
  channel,
  isInitializingCall,
 } = useStreamClient(session, loadingSession, isHost, isParticipant);

  // =============================
  // Join session handler
  // =============================
  const handleJoinSession = () => {
    joinSessionMutation.mutate(sessionId);
  };

  // =============================
  // End session handler (host only)
  // =============================
  const handleEndSession = () => {
    endSessionMutation.mutate(sessionId, {
      onSuccess: () => navigate("/dashboard"),
    });
  };

  // =============================
  // Loading state
  // =============================
  if (loadingSession) {
    return (
      <div className="h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  // =============================
  // Session not found
  // =============================
  if (!session) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl font-semibold">Session not found</p>
      </div>
    );
  }

  // =============================
  // Session already completed
  // =============================
  if (session.status === "completed") {
    return (
      <div className="h-screen flex items-center justify-center flex-col gap-4">
        <p className="text-xl font-semibold">This session has ended</p>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
          Go back to dashboard
        </button>
      </div>
    );
  }

  // =============================
  // User not part of session yet
  // =============================
  if (!isHost && !isParticipant) {
    return (
      <div className="min-h-screen bg-base-300">
        <Navbar />
        <div className="flex flex-col items-center justify-center mt-40 gap-4">
          <h2 className="text-2xl font-bold">{session.problem}</h2>
          <p className="text-base opacity-70">
            Difficulty: {session.difficulty}
          </p>

          <button
            className="btn btn-primary"
            onClick={handleJoinSession}
            disabled={joinSessionMutation.isPending}
          >
            {joinSessionMutation.isPending ? "Joining..." : "Join Session"}
          </button>
        </div>
      </div>
    );
  }

  // =============================
  // Waiting for Stream init
  // =============================
  if (isInitializingCall || !call) {
    return (
      <div className="h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  // =============================
  // MAIN VIDEO CALL UI
  // =============================
  return (
    <div className="h-screen flex flex-col bg-base-300">
      <Navbar />

      <div className="flex-1 p-4">
        <VideoCallUI
          chatClient={chatClient}
          channel={channel}
        />
      </div>

      {/* Host-only end session button */}
      {isHost && (
        <div className="p-4 bg-base-100 border-t border-base-300 flex justify-center">
          <button
            className="btn btn-error"
            onClick={handleEndSession}
            disabled={endSessionMutation.isPending}
          >
            {endSessionMutation.isPending ? "Ending..." : "End Session"}
          </button>
        </div>
      )}
    </div>
  );
}

export default SessionPage;
