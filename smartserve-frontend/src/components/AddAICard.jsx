import React, { useState, useRef, useEffect } from "react";
import { Plus, Play, Square, Settings } from "lucide-react";
import { toast } from "sonner";

const BASE_URL = "http://127.0.0.1:5050"; // Your backend base URL

function AddAICard({ onAddAI }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [aiName, setAiName] = useState("");
  const [aiUrl, setAiUrl] = useState(""); // Optional
  const [isRunning, setIsRunning] = useState(false);
  const [aiID, setAiID] = useState(null);
  const [restaurantID, setRestaurantID] = useState(null);
  const videoRef = useRef(null);

  // Get restaurantID from localStorage when component mounts
  useEffect(() => {
    const storedRestaurantID = localStorage.getItem("restaurantID");
    if (storedRestaurantID) setRestaurantID(storedRestaurantID);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!restaurantID) {
      toast.error("Restaurant ID is missing. Open a restaurant page first.");
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/ai/add/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          aiName,
          restaurantID,
          urlStream: "0",
        }),
      });

      const data = await res.json();
      console.log("Add AI response:", data);

      if (res.ok && data.success) {
        const newAiID = data.ai?.aiID || data.key;
        setAiID(newAiID);

        if (onAddAI) onAddAI({ name: aiName, url: aiUrl, aiID: newAiID });

        setIsExpanded(false);
        setAiName("");
        setAiUrl("");
      } else {
        toast.error(data.error || "Failed to add AI.");
      }
    } catch (err) {
      console.error("Error adding AI:", err);
      toast.error(
        "An error occurred while adding the AI. Check console for details."
      );
    }
  };

  const handleStart = async () => {
    if (!aiID || !restaurantID) return;

    try {
      const res = await fetch(`${BASE_URL}/ai/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ restaurantID, aiID }),
      });

      if (!res.ok) throw new Error("Failed to start AI");

      setIsRunning(true);

      if (videoRef.current) {
        videoRef.current.src = `${BASE_URL}/ai/video_feed/${aiID}`;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Failed to start AI:", err);
      toast.error("Failed to start AI. Check console for details.");
    }
  };

  const handleStop = async () => {
    if (!aiID) return;

    try {
      const res = await fetch(`${BASE_URL}/ai/stop/${aiID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error("Failed to stop AI");

      setIsRunning(false);

      if (videoRef.current) videoRef.current.src = "";
    } catch (err) {
      console.error("Failed to stop AI:", err);
      toast.error("Failed to stop AI. Check console for details.");
    }
  };

  if (!isExpanded) {
    return (
      <div
        className="card border-2 border-dashed border-gray-300 hover:border-red-400 transition-all duration-300 cursor-pointer group animate-fade-in"
        onClick={() => setIsExpanded(true)}
      >
        <div className="flex flex-col items-center justify-center h-48 p-6">
          <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4 group-hover:from-red-50 group-hover:to-red-100 transition-all duration-300 group-hover:scale-110">
            <Plus className="w-10 h-10 text-gray-400 group-hover:text-red-500 transition-colors duration-300" />
          </div>
          <p className="text-gray-500 font-semibold text-center group-hover:text-red-600 transition-colors duration-300">Add New Camera</p>
          <p className="text-gray-400 text-sm text-center mt-2 group-hover:text-gray-600 transition-colors duration-300">Click to configure camera</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-8 animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Add New Camera</h3>
            <p className="text-sm text-gray-600">Configure your camera</p>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(false)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 text-gray-400 hover:text-gray-600"
        >
          <span className="text-2xl">×</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-700">Camera Name</label>
          <input
            type="text"
            value={aiName}
            onChange={(e) => setAiName(e.target.value)}
            className="input-field"
            placeholder="Enter camera name (e.g., Entrance Camera)"
            required
          />
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            className="flex-1 btn-primary flex items-center justify-center space-x-3 py-3"
          >
            <Settings className="w-5 h-5" />
            <span>Create Camera</span>
          </button>
        </div>
      </form>

      {aiID && (
        <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">{aiName}</h4>
              <p className="text-sm text-gray-600">Camera Created</p>
            </div>
            <span
              className={`badge ${isRunning ? "badge-success" : "badge-info"}`}
            >
              {isRunning ? "Running" : "Ready"}
            </span>
          </div>

          <video
            ref={videoRef}
            className="w-full rounded-xl border-2 border-gray-200 shadow-lg"
            autoPlay
            muted
          />

          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleStart}
              disabled={isRunning}
              className={`flex-1 py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 font-semibold ${
                isRunning
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl"
              }`}
            >
              <Play className="w-4 h-4" />
              <span>{isRunning ? "Running" : "Start"}</span>
            </button>

            <button
              onClick={handleStop}
              disabled={!isRunning}
              className={`flex-1 py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 font-semibold ${
                !isRunning
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-xl"
              }`}
            >
              <Square className="w-4 h-4" />
              <span>Stop</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddAICard;
