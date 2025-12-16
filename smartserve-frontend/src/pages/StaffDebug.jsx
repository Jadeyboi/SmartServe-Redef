import React, { useState, useEffect } from "react";
import api from "../utils/api";

function StaffDebug() {
  const [restaurantId, setRestaurantId] = useState("");
  const [debugInfo, setDebugInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Get restaurant ID
    const stored = localStorage.getItem("restaurantID");
    const userStr = localStorage.getItem("currentUser");
    const user = userStr ? JSON.parse(userStr) : null;
    const id = stored || user?.restaurantID || user?.RestaurantID || "";
    setRestaurantId(id);
  }, []);

  const testFetch = async () => {
    setLoading(true);
    const info = {
      restaurantId,
      localStorage: {
        restaurantID: localStorage.getItem("restaurantID"),
        currentUser: localStorage.getItem("currentUser"),
      },
      apiTest: null,
      directTest: null,
      debugEndpoint: null,
    };

    try {
      // Test the API method
      const apiResult = await api.staff.getByRestaurant(restaurantId);
      info.apiTest = { success: true, data: apiResult };
    } catch (e) {
      info.apiTest = { success: false, error: e.message };
    }

    try {
      // Test direct fetch
      const response = await fetch(
        `http://127.0.0.1:5050/users/staffs/${restaurantId}`
      );
      const data = await response.json();
      info.directTest = { success: response.ok, status: response.status, data };
    } catch (e) {
      info.directTest = { success: false, error: e.message };
    }

    try {
      // Test debug endpoint
      const response = await fetch(
        `http://127.0.0.1:5050/users/staffs/debug/all`
      );
      const data = await response.json();
      info.debugEndpoint = {
        success: response.ok,
        status: response.status,
        data,
      };
    } catch (e) {
      info.debugEndpoint = { success: false, error: e.message };
    }

    setDebugInfo(info);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Staff Fetching Debug Page</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Restaurant ID</h2>
        <p className="mb-4">
          Current Restaurant ID: <strong>{restaurantId || "NOT FOUND"}</strong>
        </p>
        <button
          onClick={testFetch}
          disabled={loading || !restaurantId}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Testing..." : "Run Diagnostic"}
        </button>
      </div>

      {debugInfo && (
        <div className="space-y-6">
          {/* localStorage Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              localStorage Contents
            </h2>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(debugInfo.localStorage, null, 2)}
            </pre>
          </div>

          {/* API Test */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              API Test (api.staff.getByRestaurant)
            </h2>
            <div
              className={`p-4 rounded mb-2 ${
                debugInfo.apiTest.success
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {debugInfo.apiTest.success ? "✓ Success" : "✗ Failed"}
            </div>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(debugInfo.apiTest, null, 2)}
            </pre>
          </div>

          {/* Direct Test */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              Direct Fetch Test (GET /users/staffs/{restaurantId})
            </h2>
            <div
              className={`p-4 rounded mb-2 ${
                debugInfo.directTest.success
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {debugInfo.directTest.success ? "✓ Success" : "✗ Failed"}
            </div>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(debugInfo.directTest, null, 2)}
            </pre>
          </div>

          {/* Debug Endpoint */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              Debug Endpoint (All Staff in DB)
            </h2>
            <div
              className={`p-4 rounded mb-2 ${
                debugInfo.debugEndpoint.success
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {debugInfo.debugEndpoint.success ? "✓ Success" : "✗ Failed"}
            </div>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs max-h-96">
              {JSON.stringify(debugInfo.debugEndpoint, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffDebug;
