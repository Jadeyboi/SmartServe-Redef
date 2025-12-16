import React from "react";

function MenuCard({
  image,
  title,
  description,
  category,
  categoryColor = "bg-red-600",
}) {
  return (
    <div className="card card-hover overflow-hidden group animate-fade-in">
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div
          className={`absolute top-4 right-4 ${categoryColor} text-white px-3 py-1 text-sm font-semibold rounded-full shadow-lg`}
        >
          {category}
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors duration-200">
          {title}
        </h3>
        <p className="text-gray-600 leading-relaxed line-clamp-3">
          {description}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-gray-500">View Details</span>
          <div className="w-2 h-2 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </div>
      </div>
    </div>
  );
}

export default MenuCard;
