import React from "react";
import { FaBuilding, FaEdit, FaTrash, FaEye } from "react-icons/fa";

const PropertyCard = ({ property }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 border hover:shadow-lg transition">
      <div className="flex justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {property.propertyName}
          </h2>

          <p className="text-gray-500">{property.propertyType}</p>
        </div>

        <FaBuilding size={30} className="text-orange-500" />
      </div>

      <div className="mt-4 space-y-2 text-sm text-gray-700">
        <p>📍 {property.city}</p>

        <p>🏢 Floors : {property.totalFloors}</p>

        <p>🚪 Units : {property.totalUnits}</p>

        <span
          className={`px-3 py-1 rounded-full text-white text-xs ${
            property.status === "Active" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {property.status}
        </span>
      </div>

      <div className="flex justify-end gap-3 mt-5">
        <button>
          <FaEye className="text-blue-600" />
        </button>

        <button>
          <FaEdit className="text-green-600" />
        </button>

        <button>
          <FaTrash className="text-red-600" />
        </button>
      </div>
    </div>
  );
};

export default PropertyCard;
