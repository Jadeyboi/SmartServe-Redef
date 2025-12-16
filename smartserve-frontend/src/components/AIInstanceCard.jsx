import React, { useState, useEffect } from "react";
import axios from "axios";
import { Play, Square, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";

function AIInstanceCard({ ai, onDelete }) {
  // Use the correct keys from your backend
  const aiID = ai.aiID || ai.id;
  const aiName = ai.aiName || ai.name || "(Unnamed AI)";
  const urlStream = ai.urlStream || ai.url || "";
  const runningInit =
    ai.isRunning ?? (ai.status === "running" || ai.status === "active");
  const statusInit = ai.status || (ai.isRunning ? "running" : "stopped");
  const lastActive = ai.lastActive || null;

  const backendURL = "http://127.0.0.1:5050";

  // Debug: log incoming props
  useEffect(() => {
    console.log("[AIInstanceCard] Mounted with ai:", ai);
  }, [ai]);

  const [running, setRunning] = useState(runningInit);
  const [currentStatus, setCurrentStatus] = useState(statusInit);
  const [feedUrl, setFeedUrl] = useState("");

  // Debug: log state changes
  useEffect(() => {
    console.log(
      "[AIInstanceCard] running:",
      running,
      "currentStatus:",
      currentStatus,
      "feedUrl:",
      feedUrl
    );
  }, [running, currentStatus, feedUrl]);

  // Build video feed URL when running
  useEffect(() => {
    if (running && aiID) {
      setFeedUrl(`${backendURL}/ai/video_feed/${aiID}`);
    } else {
      setFeedUrl("");
    }
  }, [running, aiID]);

  const handleStart = async () => {
    try {
      console.log("[AIInstanceCard] Starting AI:", aiID);
      await axios.post(`${backendURL}/ai/start/${aiID}`);
      setCurrentStatus("active");
      setRunning(true);
    } catch (err) {
      console.error("Error starting AI:", err.response?.data || err);
      setCurrentStatus("error");
    }
  };

  const handleStop = async () => {
    try {
      console.log("[AIInstanceCard] Stopping AI:", aiID);
      await axios.post(`${backendURL}/ai/stop/${aiID}`);
      setRunning(false);
      setCurrentStatus("inactive");
    } catch (err) {
      console.error("Error stopping AI:", err.response?.data || err);
      setCurrentStatus("error");
    }
  };

  const handleDelete = async () => {
    try {
      console.log("[AIInstanceCard] Deleting AI:", aiID);
      await axios.delete(`${backendURL}/ai/delete/${aiID}`);
      toast.success(`AI ${aiName} deleted successfully`);
      onDelete(aiID);
    } catch (err) {
      console.error("Error deleting AI:", err.response?.data || err);
      const errorMsg = err.response?.data?.error || "Failed to delete AI";
      if (err.response?.status === 404) {
        toast.warning(
          `AI ${aiName} not found - it may have been already deleted`
        );
        // Still call onDelete to remove from UI
        onDelete(aiID);
      } else {
        toast.error(errorMsg);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
      case "running":
        return "text-green-600 bg-green-100";
      case "inactive":
      case "stopped":
        return "text-red-600 bg-red-100";
      case "error":
        return "text-yellow-600 bg-yellow-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
      case "running":
        return (
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        );
      case "inactive":
      case "stopped":
        return <div className="w-2 h-2 bg-red-500 rounded-full"></div>;
      case "error":
        return <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>;
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full"></div>;
    }
  };

  return (
    <div className="card p-6 hover:shadow-xl transition-all duration-300 animate-fade-in">
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{aiName}</h3>
              <p className="text-sm text-gray-600">AI Instance</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 mb-4">
            <span
              className={`badge flex items-center space-x-2 ${getStatusColor(
                currentStatus
              )
                .replace("text-", "badge-")
                .replace("bg-", "")}`}
            >
              {getStatusIcon(currentStatus)}
              <span className="capitalize">{currentStatus}</span>
            </span>
            {lastActive && (
              <span className="text-sm text-gray-500">
                Last active: {lastActive}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="p-2 hover:bg-red-50 rounded-lg transition-colors duration-200 text-gray-400 hover:text-red-600"
          title="Delete AI"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex space-x-3 mb-6">
        <button
          onClick={handleStart}
          disabled={running}
          className={`flex-1 py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 font-semibold ${
            running
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl"
          }`}
        >
          <Play className="w-4 h-4" />
          <span>{running ? "Running" : "Start"}</span>
        </button>

        <button
          onClick={handleStop}
          disabled={!running}
          className={`flex-1 py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 font-semibold ${
            !running
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-xl"
          }`}
        >
          <Square className="w-4 h-4" />
          <span>Stop</span>
        </button>

        <button
          className="px-4 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 flex items-center justify-center space-x-2"
          title="Configure AI"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {running && feedUrl && (
        <div className="mt-6">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              Live Feed
            </h4>
            <img
              src={feedUrl}
              alt="AI Live Feed"
              className="w-full rounded-xl border-2 border-gray-200 shadow-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AIInstanceCard;
