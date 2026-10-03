import React, { useState, useEffect } from "react";
import axios from "axios";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import StatsCards from "../dashboard/StatsCards";

const Overview = ({ setSelectedHouse, setFilteredHouses }) => {
  const [houses, setHouses] = useState([]);
  const [localSelectedHouse, setLocalSelectedHouse] = useState(null);
  const [allocations, setAllocations] = useState([]);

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

  useEffect(() => {
    fetchAllocations();
  }, []);

  const fetchAllocations = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/all",
      );

      setAllocations(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const updatedHouses = houses.map((house) => {
    const allocation = allocations.find(
      (a) => String(a.houseId?._id) === String(house._id),
    );

    return {
      ...house,
      totalMembers: allocation?.totalMembers || 0,
      tenantName: allocation?.tenantName || "",
      rentStatus: allocation?.rentStatus || "pending",
    };
  });

  const fetchHouses = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/houses-status",
      );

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
  const filteredHouses = updatedHouses.filter((house) => {
    return (
      (form.state === "" || house.state === form.state) &&
      (form.district === "" || house.district === form.district) &&
      (form.city === "" || house.city === form.city) &&
      (form.floor === "" || house.floor === form.floor)
    );
  });

  useEffect(() => {
    setFilteredHouses?.(filteredHouses);
  }, [form]);

  //Stats Data
  const statsData = {
    totalHouses: filteredHouses.length,

    occupied: filteredHouses.filter((house) => house.status === "occupied")
      .length,

    vacant: filteredHouses.filter((house) => house.status !== "occupied")
      .length,
  };

  return (
    <>
      <div className="mx-auto p-6 bg-white rounded-md w-full shadow-sm mt-4">
        <StatsCards filteredHouses={filteredHouses} />
        {/* Filters */}
        <div className="grid grid-cols-2 gap-4 mb-6">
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
            label="City"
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

        {/* Layout */}
        <div className="grid grid-cols-3 gap-6">
          {/* House Cards */}
          <div className="col-span-2 grid grid-cols-3 gap-4 items-start">
            {filteredHouses.length > 0 ? (
              filteredHouses.map((house) => (
                <div
                  key={house._id}
                  onClick={() => {
                    setLocalSelectedHouse(house);
                    setSelectedHouse?.(house);
                  }}
                  className={`relative cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center transition duration-300
                    ${
                      localSelectedHouse?._id === house._id
                        ? "bg-[#068C78] border-[#068C78]"
                        : "bg-white border-gray-200 hover:border-blue-400 hover:shadow-md"
                    }
                  `}
                >
                  {/* 🟢 🔴 Rent Flag */}
                  <div className="absolute top-2 left-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        house.rentStatus === "paid"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    />
                  </div>

                  {/* 👥 Total Members */}
                  <div className="absolute -top-2 -right-2 bg-white border border-gray-300 text-xs w-6 h-6 flex items-center justify-center rounded-full shadow">
                    {house.totalMembers || 0}
                  </div>

                  {/* 🏠 House Image */}
                  <img
                    src="./house.png"
                    alt="house"
                    className="w-16 h-16 object-contain"
                  />

                  {/* 🏠 House Number */}
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      localSelectedHouse?._id === house._id
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {house.houseNumber}
                  </p>

                  {/* 🏢 Floor */}
                  <p
                    className={`text-xs ${
                      localSelectedHouse?._id === house._id
                        ? "text-gray-100"
                        : "text-gray-500"
                    }`}
                  >
                    {house.floor}
                  </p>

                  {/* Occupied/Vacant */}
                  <span
                    className={`mt-2 text-xs px-2 py-1 rounded-full ${
                      house.status === "occupied"
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    {house.status === "occupied" ? "Occupied" : "Vacant"}
                  </span>

                  {/* Tenant Name */}
                  {house.status === "occupied" && house.tenantName && (
                    <p
                      className={`text-xs mt-1 ${
                        localSelectedHouse?._id === house._id
                          ? "text-white"
                          : "text-red-500"
                      }`}
                    >
                      👤 {house.tenantName}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-500">No houses found</p>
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
                    <strong>City:</strong> {localSelectedHouse.city}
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
                  <p>
                    <strong>Maintenance:</strong>{" "}
                    {localSelectedHouse.maintenance}
                  </p>
                  <p>
                    <strong>Suitable For:</strong>{" "}
                    {localSelectedHouse.suitableFor}
                  </p>
                </div>

                {/* <div className="mt-6">
                  <Button text={"+ Allocate"} />
                </div> */}
              </>
            ) : (
              <p className="text-gray-500">Click any house to view details</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
    </>
  );
};

export default Overview;
