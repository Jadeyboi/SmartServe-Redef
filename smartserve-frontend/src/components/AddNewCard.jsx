import React from "react";
import { Plus } from "lucide-react";

function AddNewCard() {
  return (
    <div className="card border-2 border-dashed border-gray-300 hover:border-red-400 transition-all duration-300 cursor-pointer group animate-fade-in">
      <div className="flex flex-col items-center justify-center h-48 p-6">
        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4 group-hover:from-red-50 group-hover:to-red-100 transition-all duration-300 group-hover:scale-110">
          <Plus className="w-10 h-10 text-gray-400 group-hover:text-red-500 transition-colors duration-300" />
        </div>
        <p className="text-gray-500 font-semibold text-center group-hover:text-red-600 transition-colors duration-300">
          Add New Menu Item
        </p>
        <p className="text-gray-400 text-sm text-center mt-2 group-hover:text-gray-600 transition-colors duration-300">
          Click to create a new menu item
        </p>
      </div>
    </div>
  );
}

export default AddNewCard;
