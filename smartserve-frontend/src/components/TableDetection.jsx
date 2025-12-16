import { useState, useEffect } from 'react';
import { Video, Play, Square, Eye, Activity, Camera } from 'lucide-react';
import { aiAPI } from '../utils/api';
import { getDatabase, ref, onValue, off } from 'firebase/database';

export default function TableDetection({ restaurantId }) {
  const [aiInstances, setAiInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detectionStats, setDetectionStats] = useState({
    totalTables: 0,
    totalChairs: 0,
    vacantTables: 0,
    vacantChairs: 0,
    occupiedTables: 0,
    occupiedChairs: 0,
  });

  // Fetch AI instances
  useEffect(() => {
    fetchAIs();
  }, [restaurantId]);

  // Listen to Firebase for real-time detection data
  useEffect(() => {
    if (aiInstances.length === 0) return;

    const db = getDatabase();
    const listeners = [];
    const detectionData = {};

    aiInstances.forEach((ai) => {
      const aiID = ai.aiID || ai.id;
      const detectionPath = `detection/latest/${aiID}`;
      const detectionRef = ref(db, detectionPath);

      const unsubscribe = onValue(detectionRef, (snapshot) => {
        const data = snapshot.val();
        
        // Check if data is stale (older than 30 seconds)
        let isStale = false;
        if (data && data.timestamp) {
          const dataTime = new Date(data.timestamp);
          const now = new Date();
          const ageInSeconds = (now - dataTime) / 1000;
          isStale = ageInSeconds > 30;
        }

        detectionData[aiID] = (data && !isStale) ? data : null;

        // Recalculate stats
        let stats = {
          totalTables: 0,
          totalChairs: 0,
          vacantTables: 0,
          vacantChairs: 0,
          occupiedTables: 0,
          occupiedChairs: 0,
        };

        Object.values(detectionData).forEach((aiData) => {
          if (aiData && aiData.objects) {
            Object.values(aiData.objects).forEach((obj) => {
              if (obj.label === 'table') {
                stats.totalTables++;
                if (obj.status === 'vacant') stats.vacantTables++;
                if (obj.status === 'occupied') stats.occupiedTables++;
              } else if (obj.label === 'chair') {
                stats.totalChairs++;
                if (obj.status === 'vacant') stats.vacantChairs++;
                if (obj.status === 'occupied') stats.occupiedChairs++;
              }
            });
          }
        });

        setDetectionStats(stats);
      });

      listeners.push({ ref: detectionRef, unsubscribe });
    });

    return () => {
      listeners.forEach(({ ref: detectionRef }) => {
        off(detectionRef);
      });
    };
  }, [aiInstances]);

  const fetchAIs = async () => {
    setLoading(true);
    try {
      const response = await aiAPI.listAIs(restaurantId);
      if (response && Array.isArray(response.ais)) {
        setAiInstances(response.ais);
      } else {
        setAiInstances([]);
      }
    } catch (err) {
      console.error('Error fetching AIs:', err);
      setAiInstances([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartAI = async (aiId) => {
    try {
      await aiAPI.startAI(aiId);
      fetchAIs();
    } catch (error) {
      console.error('Error starting AI:', error);
      alert('Failed to start AI');
    }
  };

  const handleStopAI = async (aiId) => {
    try {
      await aiAPI.stopAI(aiId);
      fetchAIs();
    } catch (error) {
      console.error('Error stopping AI:', error);
      alert('Failed to stop AI');
    }
  };

  const handleDeleteAI = async (aiId) => {
    if (!confirm('Delete this AI instance?')) return;
    try {
      await aiAPI.deleteAI(aiId);
      fetchAIs();
    } catch (error) {
      console.error('Error deleting AI:', error);
      alert('Failed to delete AI');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Table Detection</h2>
        <p className="text-gray-600 mt-1">AI-powered real-time table and chair monitoring</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-blue-600 font-medium">Total Tables</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-900">{detectionStats.totalTables}</p>
        </div>

        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-green-600 font-medium">Vacant Tables</span>
            <Activity className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-900">{detectionStats.vacantTables}</p>
        </div>

        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-red-600 font-medium">Occupied Tables</span>
            <Activity className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-900">{detectionStats.occupiedTables}</p>
        </div>

        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-purple-600 font-medium">Total Chairs</span>
            <Activity className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-purple-900">{detectionStats.totalChairs}</p>
        </div>

        <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-teal-600 font-medium">Vacant Chairs</span>
            <Activity className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-bold text-teal-900">{detectionStats.vacantChairs}</p>
        </div>

        <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-orange-600 font-medium">Occupied Chairs</span>
            <Activity className="w-4 h-4 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-orange-900">{detectionStats.occupiedChairs}</p>
        </div>
      </div>

      {/* AI Instances */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">AI Camera Instances</h3>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">{aiInstances.filter(ai => ai.status === 'running').length} Active</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading AI instances...</p>
          </div>
        ) : aiInstances.length === 0 ? (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No AI instances configured</p>
            <p className="text-gray-500 text-sm mt-1">Contact support to set up AI detection</p>
          </div>
        ) : (
          <div className="space-y-4">
            {aiInstances.map((ai) => (
              <div
                key={ai.aiID}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${
                    ai.status === 'running' ? 'bg-green-100' : 'bg-gray-200'
                  }`}>
                    <Video className={`w-5 h-5 ${
                      ai.status === 'running' ? 'text-green-600' : 'text-gray-500'
                    }`} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{ai.aiName || 'AI Camera'}</h4>
                    <p className="text-sm text-gray-600">{ai.url || 'No URL configured'}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        ai.status === 'running'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-700'
                      }`}>
                        {ai.status || 'Unknown'}
                      </span>
                      <span className="text-xs text-gray-500">
                        Last active: {ai.lastActive || 'Never'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {ai.status === 'running' ? (
                    <button
                      onClick={() => handleStopAI(ai.aiID)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Square className="w-4 h-4" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartAI(ai.aiID)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAI(ai.aiID)}
                    className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Camera Status</p>
            <p className="text-xl font-bold text-gray-900">Online</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">AI Confidence</p>
            <p className="text-xl font-bold text-gray-900">94.5%</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Last Update</p>
            <p className="text-xl font-bold text-gray-900">2s ago</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Data Quality</p>
            <p className="text-xl font-bold text-gray-900">Excellent</p>
          </div>
        </div>
      </div>
    </div>
  );
}
