import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosClient from "../utils/axiosClient";

import {
  useActiveSessions,
  useCreateSession,
  useMyRecentSessions,
} from "../hooks/useSessions";

import Navbar from "../components/Navbar";
import WelcomeSection from "../components/WelcomeSection";
import StatsCards from "../components/StatsCards";
import ActiveSessions from "../components/ActiveSessions";
import RecentSessions from "../components/RecentSessions";
import CreateSessionModal from "../components/CreateSessionModal";

function DashboardPage() {
  const navigate = useNavigate();

  // ✅ Redux auth (YOUR system)
  const { user } = useSelector((state) => state.auth);

  // Modal + room state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomConfig, setRoomConfig] = useState({
    problem: "",
    difficulty: "",
  });

  // ✅ IMPORTANT: problems from BACKEND
  const [problems, setProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(false);

  // React Query hooks
  const createSessionMutation = useCreateSession();
  const { data: activeSessionsData, isLoading: loadingActiveSessions } =
    useActiveSessions();
  const { data: recentSessionsData, isLoading: loadingRecentSessions } =
    useMyRecentSessions();

  // 🔥 FETCH PROBLEMS (THIS WAS MISSING)
  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoadingProblems(true);
        const { data } = await axiosClient.get("/problem/getAllProblem");
        setProblems(data || []);
      } catch (err) {
        console.error("Failed to load problems", err);
        setProblems([]);
      } finally {
        setLoadingProblems(false);
      }
    };

    fetchProblems();
  }, []);

  // Create session
  const handleCreateRoom = () => {
    console.log("Create button clicked");
    console.log("Room config:", roomConfig);

    if (!roomConfig.problem || !roomConfig.difficulty) {
      console.log("Missing problem or difficulty");
      return;
    }

    createSessionMutation.mutate(
      {
        problem: roomConfig.problem,
        difficulty: roomConfig.difficulty.toLowerCase(),
      },
      {
        onSuccess: (data) => {
          setShowCreateModal(false);
          navigate(`/session/${data.session._id}`);
        },
      }
    );
  };

  const activeSessions = activeSessionsData?.sessions || [];
  const recentSessions = recentSessionsData?.sessions || [];

  // ✅ MongoDB _id based check (NOT clerkId)
  const isUserInSession = (session) => {
    if (!user?._id) return false;

    return (
      session.host?._id === user._id ||
      session.participant?._id === user._id
    );
  };

  return (
    <>
      <div className="min-h-screen bg-base-300">
        <Navbar />

        {/* Welcome section */}
        <WelcomeSection onCreateSession={() => setShowCreateModal(true)} />

        {/* Main layout */}
        <div className="container mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <StatsCards
              activeSessionsCount={activeSessions.length}
              recentSessionsCount={recentSessions.length}
            />

            <ActiveSessions
              sessions={activeSessions}
              isLoading={loadingActiveSessions}
              isUserInSession={isUserInSession}
            />
          </div>

          <RecentSessions
            sessions={recentSessions}
            isLoading={loadingRecentSessions}
          />
        </div>
      </div>

      {/* ✅ CREATE SESSION MODAL */}
      <CreateSessionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        roomConfig={roomConfig}
        setRoomConfig={setRoomConfig}
        onCreateRoom={handleCreateRoom}
        isCreating={createSessionMutation.isPending}
        problems={problems}              // 🔥 THIS FIXES THE BLANK SCREEN
        loadingProblems={loadingProblems}
      />
    </>
  );
}

export default DashboardPage;
