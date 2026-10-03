import React from "react";
import axios from "axios";
import { useState, useEffect } from "react";

const HouseList = () => {
  const [houses, setHouses] = useState([]);

  //fetch house
  const fetchHouses = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/house/list",
      );

      setHouses(res.data.data || res.data);
    } catch (error) {
      console.log(error);
    }
  };

  //delete house
  const deleteHouse = async (id) => {
    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/house/delete/${id}`,
      );

      // 🔥 remove from UI instantly (no refresh needed)
      setHouses((prev) => prev.filter((h) => h._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchHouses();
  }, []);

  return (
    <div className="p-5">
      <h2 className="text-xl font-bold mb-4">House List</h2>

      <div className="overflow-x-auto rounded-2xl shadow ">
        <table className="w-full min-w-350 bg-white text-sm  border border-gray-200 border-spacing-y-2 text-center ">
          <thead className="bg-[#E2E4FF]">
            <tr className="text-center">
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                House No
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Address
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Door No
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Landmark
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                City
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                District
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                State
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                EB No
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Tax No
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Pincode
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Rent Amount
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Rent Type
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Vacate Intimate
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Advance
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Direction
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Floor
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Room Type
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Maintenance
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Suitable For
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Amenities
              </th>
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Delete
              </th>
            </tr>
          </thead>

          <tbody>
            {houses.map((house) => (
              <tr key={house._id} className="border-t text-center">
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.houseNumber || "-"}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.address}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.doorNumber}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.landmark}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.city}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.district}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.state}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.ebNumber}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.propertyTaxNumber}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.pincode}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.rentAmount}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.rentType}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.vacateIntimate}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.advance}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.direction}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.floor}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.roomType}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.maintenance}
                </td>
                <td className="border border-gray-300 px-4 py-1.5 whitespace-nowrap">
                  {house.suitableFor}
                </td>

                {/* Amenities Dropdown */}
                <td className="px-5 ">
                  <details className="cursor-pointer">
                    <summary className="bg-blue-100 px-2 py-1 rounded">
                      View
                    </summary>

                    <div className="mt-2 text-left bg-white shadow rounded p-2 w-48">
                      {Object.entries(house.amenities || {}).map(
                        ([key, value]) =>
                          value && (
                            <p key={key} className="text-sm py-1">
                              ✅ {key}
                            </p>
                          ),
                      )}
                    </div>
                  </details>
                </td>

                <td>
                  <button
                    onClick={() => deleteHouse(house._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HouseList;
