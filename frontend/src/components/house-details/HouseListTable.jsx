import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";
import AddHouseDetails from "./AddHouseDetails";

const HouseList = ({ refreshRef }) => {
  const api = useApi();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingHouse, setEditingHouse] = useState(null);

  const { getToken, isLoaded, isSignedIn } = useAuth();

  const API_URL = "/api/house";

  // Fetch houses using the Clerk authentication token
  const fetchHouses = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setErrorMessage("Please log in to view your houses.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const token = await getToken();

      if (!token) {
        setErrorMessage("Unable to get your login token. Please log in again.");
        return;
      }

      const res = await api.get(`${API_URL}/list`);

      const houseData = res.data?.data;

      if (!Array.isArray(houseData)) {
        throw new Error("The API did not return a valid house list.");
      }

      setHouses(houseData);
      console.log("Houses fetched successfully:", houseData.length);
    } catch (error) {
      console.error(
        "Error fetching houses:",
        error.response?.data || error.message,
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load houses. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [api, getToken, isLoaded, isSignedIn]);

  // Delete a house using the Clerk authentication token
  const deleteHouse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this house?")) {
      return;
    }

    try {
      setErrorMessage("");

      const token = await getToken();

      if (!token) {
        setErrorMessage("Please log in again to delete a house.");
        return;
      }

      await api.delete(`${API_URL}/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHouses((prev) => prev.filter((house) => house._id !== id));
    } catch (error) {
      console.error(
        "Error deleting house:",
        error.response?.data || error.message,
      );

      setErrorMessage(
        error.response?.data?.message || "Unable to delete this house.",
      );
    }
  };

  useEffect(() => {
    if (refreshRef) {
      refreshRef.current = fetchHouses;
    }

    fetchHouses();

    return () => {
      if (refreshRef) {
        refreshRef.current = null;
      }
    };
  }, [fetchHouses, refreshRef]);

  return (
    <div className="p-5">
      <h2 className="text-xl font-bold mb-4">Property List</h2>
      {loading && <p className="mb-4 text-gray-600">Loading properties...</p>}

      {errorMessage && <p className="mb-4 text-red-600">{errorMessage}</p>}

      {!loading && !errorMessage && houses.length === 0 && (
        <p className="mb-4 text-gray-600">
          No properties found. Add a property to see it here.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl shadow ">
        <table className="w-full min-w-350 bg-white text-sm  border border-gray-200 border-spacing-y-2 text-center ">
          <thead className="bg-[#E2E4FF]">
            <tr className="text-center">
              <th className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap">
                Property No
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
                Area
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
                Edit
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
                  {Number(String(house.maintenance ?? "").replace(/,/g, "").trim()) > 0
                    ? house.maintenance
                    : ""}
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

                <td className="border border-gray-300 px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingHouse(house)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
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

      {editingHouse && (
        <AddHouseDetails
          houseToEdit={editingHouse}
          onClose={() => setEditingHouse(null)}
          onSaved={() => fetchHouses()}
        />
      )}
    </div>
  );
};

export default HouseList;
