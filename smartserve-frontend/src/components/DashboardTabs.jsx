import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

function DashboardTabs() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      id: "menu",
      label: "List of Restaurant Branches",
      path: "/staff/dashboard",
    },
  ];

  const handleTabClick = (path) => {
    navigate(path);
  };

  const getActiveTab = () => {
    const currentPath = location.pathname;
    const activeTab = tabs.find((tab) => tab.path === currentPath);
    return activeTab ? activeTab.id : "menu";
  };

  return (
    <div className="mb-8 animate-fade-in">
      <div className="flex space-x-1 bg-white/50 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-white/20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.path)}
            className={`flex-1 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
              getActiveTab() === tab.id
                ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default DashboardTabs;
