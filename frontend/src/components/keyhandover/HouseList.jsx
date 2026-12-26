import React, { useState, useEffect } from "react";
import axios from "axios";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import { useNavigate } from "react-router-dom";
import useApi from "../../hook/useApi";

const HouseList = ({ setSelectedHouse }) => {
  const api = useApi();
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [localSelectedHouse, setLocalSelectedHouse] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const hasPositiveMaintenance = (value) => {
    if (value === null || value === undefined || value === "") return false;
    const numeric = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(numeric) && numeric > 0;
  };

  const [form, setForm] = useState({
    state: "",
    district: "",
    city: "",
    floor: "",
    houseNo: "",
    roomType: "",
  });

  // Fetch houses
  useEffect(() => {
    fetchHouses();
  }, []);

  const fetchHouses = async () => {
    try {
      const response = await api.get("/api/allocation/houses-status");

      setHouses(response.data.data);
    } catch (error) {
      console.log("Fetch Error:", error.response?.data || error.message);
    }
  };
  // Dynamic dropdown values from DB
  const stateOptions = [...new Set(houses.map((h) => h.state).filter(Boolean))];

  const districtOptions = [
    ...new Set(
      houses
        .filter((h) => !form.state || h.state === form.state)
        .map((h) => h.district)
        .filter(Boolean),
    ),
  ];

  const cityOptions = [
    ...new Set(
      houses
        .filter(
          (h) =>
            (!form.state || h.state === form.state) &&
            (!form.district || h.district === form.district),
        )
        .map((h) => h.city)
        .filter(Boolean),
    ),
  ];

  const floorOptions = [
    ...new Set(
      houses
        .filter(
          (h) =>
            (!form.state || h.state === form.state) &&
            (!form.district || h.district === form.district) &&
            (!form.city || h.city === form.city),
        )
        .map((h) => h.floor)
        .filter(Boolean),
    ),
  ];

  // Filter cards
  const filteredHouses = houses.filter((house) => {
    return (
      (form.state === "" || house.state === form.state) &&
      (form.district === "" || house.district === form.district) &&
      (form.city === "" || house.city === form.city) &&
      (form.floor === "" || house.floor === form.floor)
    );
  });

  return (
    <>
      <div className="mx-auto p-4 sm:p-6 bg-white rounded-md w-full shadow-sm mt-4">
        {/* Collapsible Filters */}
        <div className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
            >
              <span>Filter</span>
              {[form.state, form.district, form.city, form.floor].filter(Boolean).length > 0 && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                  {[form.state, form.district, form.city, form.floor].filter(Boolean).length}
                </span>
              )}
            </button>
            {(form.state || form.district || form.city || form.floor) && (
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    state: "",
                    district: "",
                    city: "",
                    floor: "",
                  })
                }
                className="text-sm text-blue-600 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <DropDown
                label="State"
                options={stateOptions}
                value={form.state}
                onChange={(val) =>
                  setForm({
                    ...form,
                    state: val,
                    district: "",
                    city: "",
                    floor: "",
                  })
                }
              />

              <DropDown
                label="District"
                options={districtOptions}
                value={form.district}
                onChange={(val) =>
                  setForm({
                    ...form,
                    district: val,
                    city: "",
                    floor: "",
                  })
                }
              />

              <DropDown
                label="Area"
                options={cityOptions}
                value={form.city}
                onChange={(val) =>
                  setForm({
                    ...form,
                    city: val,
                    floor: "",
                  })
                }
              />

              <DropDown
                label="Floor"
                options={floorOptions}
                value={form.floor}
                onChange={(val) => setForm({ ...form, floor: val })}
              />
            </div>
          )}
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* House Cards */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 items-start">
            {filteredHouses.length > 0 ? (
              filteredHouses.map((house) => (
                <div
                  key={house._id}
                  onClick={() => {
                    setLocalSelectedHouse(house);
                    setSelectedHouse(house);
                  }}
                  className={`cursor-pointer border rounded-xl p-4 text-center shadow transition ${
                    localSelectedHouse?._id === house._id
                      ? "border-blue-500 bg-blue-50 "
                      : "hover:bg-blue-100"
                  }`}
                >
                  {/* 🏠 Icon */}
                  <div className="text-5xl">🏠</div>

                  {/* House Number */}
                  <p className="mt-2 font-semibold">{house.houseNumber}</p>

                  {/* Floor */}
                  <p className="text-sm text-gray-500">{house.floor}</p>

                  {/* STATUS BADGE */}
                  <span
                    className={`inline-block mt-2 px-2.5 py-1 text-[11px] font-semibold rounded-full ${
                      house.status === "occupied"
                        ? "bg-red-100 text-red-700"
                        : house.status === "partially-occupied"
                          ? "bg-yellow-100 text-yellow-800"
                          : house.status === "closed"
                            ? "bg-gray-200 text-gray-700"
                            : "bg-green-100 text-green-700"
                    }`}
                  >
                    {house.status === "occupied"
                      ? "Occupied"
                      : house.status === "partially-occupied"
                        ? "Partially Occupied"
                        : house.status === "closed"
                          ? "Closed"
                          : "Ready to Occupy"}
                  </span>
                  {house.status === "occupied" && house.tenantName && (
                    <p className="text-xs text-red-500 mt-1">
                      👤 {house.tenantName}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-500">No properties found</p>
            )}
          </div>

          {/* Right Panel */}
          <div className="bg-gray-50 rounded-xl p-5 shadow">
            {localSelectedHouse ? (
              <>
                <h2 className="text-xl font-bold mb-4 text-blue-600">
                  {localSelectedHouse.houseNumber}
                </h2>

                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Address:</strong> {localSelectedHouse.address}
                  </p>
                  <p>
                    <strong>District:</strong> {localSelectedHouse.district}
                  </p>
                  <p>
                    <strong>Area:</strong> {localSelectedHouse.city}
                  </p>
                  <p>
                    <strong>State:</strong> {localSelectedHouse.state}
                  </p>
                  <p>
                    <strong>Floor:</strong> {localSelectedHouse.floor}
                  </p>
                  <p>
                    <strong>Room Type:</strong> {localSelectedHouse.roomType}
                  </p>
                  <p>
                    <strong>Rent Type:</strong> {localSelectedHouse.rentType}
                  </p>
                  <p>
                    <strong>Advance:</strong> ₹{localSelectedHouse.advance}
                  </p>
                  {hasPositiveMaintenance(localSelectedHouse.maintenance) && (
                    <p>
                      <strong>Maintenance:</strong>{" "}
                      ₹{Number(String(localSelectedHouse.maintenance).replace(/,/g, "").trim()).toLocaleString("en-IN")}
                    </p>
                  )}
                  <p>
                    <strong>Suitable For:</strong>{" "}
                    {localSelectedHouse.suitableFor}
                  </p>
                </div>

                <div className="mt-6">
                  <Button
                    text={"+ Allocate"}
                    onClick={() => navigate("/welcomekey-handover")}
                  />
                </div>
              </>
            ) : (
              <p className="text-gray-500">Click any property to view details</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
    </>
  );
};

export default HouseList;
