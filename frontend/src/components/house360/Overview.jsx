import React, { useState, useEffect } from "react";
import axios from "axios";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import StatsCards from "../dashboard/StatsCards";
import AddHouseDetails from "../house-details/AddHouseDetails";
import useApi from "../../hook/useApi";

const Overview = ({ setSelectedHouse, setFilteredHouses }) => {
  const api = useApi();
  const [houses, setHouses] = useState([]);
  const [localSelectedHouse, setLocalSelectedHouse] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [editingHouse, setEditingHouse] = useState(null);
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

  useEffect(() => {
    fetchAllocations();
  }, []);

  const fetchAllocations = async () => {
    try {
      const res = await api.get("/api/allocation/all");

      setAllocations(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const updatedHouses = houses.map((house) => {
    const activeAllocations = allocations.filter((allocation) => {
      const allocationHouseId = allocation.houseId?._id || allocation.houseId;

      return (
        String(allocationHouseId) === String(house._id) &&
        allocation.status === "Active"
      );
    });

    const tenants = activeAllocations.map((allocation) => {
      const tenant =
        allocation.tenantId && typeof allocation.tenantId === "object"
          ? allocation.tenantId
          : {};

      return {
        _id: tenant._id || allocation.tenantId,
        tenantName: tenant.tenantName || allocation.tenantName || "Tenant",
        phone: tenant.phone || allocation.phone || "",
        photoFile: tenant.photoFile || "",
        advanceAmount: Number(allocation.advanceAmount) || 0,
        rentAmount: Number(allocation.rentAmount) || 0,
      };
    });

    return {
      ...house,
      tenants,
      totalMembers: activeAllocations.reduce(
        (total, allocation) => total + (Number(allocation.totalMembers) || 0),
        0,
      ),
      tenantNames: tenants.map((tenant) => tenant.tenantName),
      tenantName: tenants[0]?.tenantName || "",
      rentStatus: activeAllocations[0]?.rentStatus || "pending",
    };
  });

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

    partiallyOccupied: filteredHouses.filter(
      (house) => house.status === "partially-occupied",
    ).length,

    vacant: filteredHouses.filter((house) => house.status === "vacant").length,

    closed: filteredHouses.filter((house) => house.status === "closed").length,
  };
  return (
    <>
      <div className="mx-auto p-4 sm:p-6 bg-white rounded-md w-full shadow-sm mt-4">
        <StatsCards filteredHouses={filteredHouses} />
        {/* Collapsible Filters */}
        <div className="my-5">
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

                  {/* Occupied / Ready to Occupy */}
                  <span
                    className={`mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full text-center ${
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

                  {/* Tenant Name */}
                  {["occupied", "partially-occupied"].includes(house.status) &&
                    house.tenantName && (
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
              <p className="text-gray-500">No properties found</p>
            )}
          </div>

          {/* Right Panel */}
          <div className="bg-gray-50 rounded-xl p-5 shadow">
            {localSelectedHouse ? (
              <>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-blue-600">
                    {localSelectedHouse.houseNumber}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingHouse(localSelectedHouse)}
                    className="rounded-lg bg-blue-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-600"
                  >
                    Edit Property
                  </button>
                </div>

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

                  {/* Tenants living in the selected house */}
                  <div className="mt-6 border-t pt-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Current Tenants ({localSelectedHouse.tenants?.length || 0}
                      )
                    </h3>

                    {localSelectedHouse.tenants?.length > 0 ? (
                      <div className="space-y-4">
                        {localSelectedHouse.tenants.map((tenant, index) => {
                          console.log("HOUSE 360 TENANT:", {
                            name: tenant.tenantName,
                            photoFile: tenant.photoFile,
                          });

                          return (
                            <div
                              key={tenant._id || index}
                              className="flex items-center gap-3 rounded-xl border bg-white p-3 shadow-sm"
                            >
                              {tenant.photoFile ? (
                                <img
                                  src={tenant.photoFile}
                                  alt={tenant.tenantName}
                                  className="h-16 w-16 rounded-full object-cover border"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = "/default-avatar.png";
                                  }}
                                />
                              ) : (
                                <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                  <span className="text-2xl">
                                    {tenant.tenantName
                                      ?.charAt(0)
                                      ?.toUpperCase() || "T"}
                                  </span>
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="font-semibold text-gray-800">
                                  {tenant.tenantName}
                                </p>

                                <p className="text-sm text-gray-500">
                                  {tenant.phone || "Phone not available"}
                                </p>

                                <p className="text-sm text-gray-600">
                                  Advance: ₹
                                  {tenant.advanceAmount.toLocaleString("en-IN")}
                                </p>

                                <p className="text-sm text-gray-600">
                                  Monthly Rent: ₹
                                  {tenant.rentAmount.toLocaleString("en-IN")}
                                </p>

                                <span className="text-xs text-green-600">
                                  Currently Allocated
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No tenants currently allocated to this property.
                      </p>
                    )}
                  </div>
                </div>

                {/* <div className="mt-6">
                  <Button text={"+ Allocate"} />
                </div> */}
              </>
            ) : (
              <p className="text-gray-500">Click any property to view details</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
      {editingHouse && (
        <AddHouseDetails
          houseToEdit={editingHouse}
          onClose={() => setEditingHouse(null)}
          onSaved={(updatedHouse) => {
            fetchHouses();
            if (updatedHouse) {
              setLocalSelectedHouse((prev) => ({ ...prev, ...updatedHouse }));
              setSelectedHouse?.((prev) =>
                prev ? { ...prev, ...updatedHouse } : updatedHouse,
              );
            }
          }}
        />
      )}
    </>
  );
};

export default Overview;
