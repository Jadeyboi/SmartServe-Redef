import React, { useState, useEffect } from "react";
import { DashboardHeader, AddAICard } from "../components";
import { useParams } from "react-router-dom";
import axios from "axios";
import AIInstanceCard from "../components/AIInstanceCard";
import { getDatabase, ref, onValue, off } from "firebase/database";

function AIManagement() {
  const { id: restaurantID } = useParams();
  const [ais, setAis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detectionStats, setDetectionStats] = useState({
    totalTables: 0,
    totalChairs: 0,
    vacantTables: 0,
    vacantChairs: 0,
    occupiedTables: 0,
    occupiedChairs: 0,
  });

  const backendURL = "http://127.0.0.1:5050";

  useEffect(() => {
    const fetchAIs = async () => {
      try {
        const response = await axios.get(
          `${backendURL}/ai/list/${restaurantID}`
        );
        console.log("Fetched AIs (raw):", response.data);

        // Use the array directly if keys match your backend
        if (Array.isArray(response.data.ais)) {
          setAis(response.data.ais);
        } else {
          setAis([]);
        }
      } catch (err) {
        console.error("Failed to fetch AIs:", err.response?.data || err);
        setAis([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAIs();
  }, [restaurantID]);

  // Listen to detection data from Firebase
  useEffect(() => {
    if (ais.length === 0) return;

    const db = getDatabase();
    const listeners = [];

    const updateStats = () => {
      let stats = {
        totalTables: 0,
        totalChairs: 0,
        vacantTables: 0,
        vacantChairs: 0,
        occupiedTables: 0,
        occupiedChairs: 0,
      };

      ais.forEach((ai) => {
        const detectionRef = ref(db, `detection/latest/${ai.aiID}`);
        
        const unsubscribe = onValue(detectionRef, (snapshot) => {
          const data = snapshot.val();
          if (data && data.objects) {
            Object.values(data.objects).forEach((obj) => {
              if (obj.label === "table") {
                stats.totalTables++;
                if (obj.status === "vacant") stats.vacantTables++;
                if (obj.status === "occupied") stats.occupiedTables++;
              } else if (obj.label === "chair") {
                stats.totalChairs++;
                if (obj.status === "vacant") stats.vacantChairs++;
                if (obj.status === "occupied") stats.occupiedChairs++;
              }
            });
          }
          setDetectionStats({ ...stats });
        });

        listeners.push({ ref: detectionRef, unsubscribe });
      });
    };

    updateStats();

    return () => {
      listeners.forEach(({ ref: detectionRef, unsubscribe }) => {
        off(detectionRef);
      });
    };
  }, [ais]);

  const handleDelete = (deletedID) => {
    setAis((prev) => prev.filter((ai) => ai.aiID !== deletedID));
    console.log("Deleted AI with ID:", deletedID);
  };

  const handleAddAI = (newAI) => {
    setAis((prev) => [...prev, newAI]);
    console.log("Added new AI:", newAI);
  };

  return (
    <div className="p-6">
      <DashboardHeader
        title="Table Detection Management"
        description="Manage cameras for table detection in this restaurant"
      />

      {/* Detection Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="card p-4 bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-sm text-gray-600 mb-1">Total Tables</div>
          <div className="text-3xl font-bold text-blue-600">
            {detectionStats.totalTables}
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-sm text-gray-600 mb-1">Vacant Tables</div>
          <div className="text-3xl font-bold text-green-600">
            {detectionStats.vacantTables}
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-br from-red-50 to-red-100">
          <div className="text-sm text-gray-600 mb-1">Occupied Tables</div>
          <div className="text-3xl font-bold text-red-600">
            {detectionStats.occupiedTables}
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-sm text-gray-600 mb-1">Total Chairs</div>
          <div className="text-3xl font-bold text-purple-600">
            {detectionStats.totalChairs}
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-br from-teal-50 to-teal-100">
          <div className="text-sm text-gray-600 mb-1">Vacant Chairs</div>
          <div className="text-3xl font-bold text-teal-600">
            {detectionStats.vacantChairs}
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-br from-orange-50 to-orange-100">
          <div className="text-sm text-gray-600 mb-1">Occupied Chairs</div>
          <div className="text-3xl font-bold text-orange-600">
            {detectionStats.occupiedChairs}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <AddAICard restaurantID={restaurantID} onAdd={handleAddAI} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {loading ? (
          <p>Loading AIs...</p>
        ) : ais.length === 0 ? (
          <p className="text-gray-500 col-span-full">
            No AI instances found for this restaurant.
          </p>
        ) : (
          ais.map((ai) => (
            <AIInstanceCard key={ai.aiID} ai={ai} onDelete={handleDelete} />
          ))
        )}
      </div>
    </div>
  );
}

export default AIManagement;
