import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import useApi from "../hook/useApi";

const getArray = (response) => {
  const body = response?.data;

  if (Array.isArray(body)) return body;

  for (const key of ["data", "tenants", "allocations", "houses", "results"]) {
    if (Array.isArray(body?.[key])) return body[key];
  }

  return [];
};

const getId = (value) => {
  if (value && typeof value === "object") {
    return String(value._id ?? value.id ?? "");
  }

  return String(value ?? "");
};

const getPropertyName = (record) =>
  record?.houseNumber ||
  record?.propertyName ||
  record?.houseName ||
  record?.house?.houseNumber ||
  record?.house?.propertyName ||
  "Property not specified";

const getLocation = (record) =>
  record?.houseLocation ||
  record?.location ||
  record?.house?.city ||
  record?.city ||
  "Location not specified";

const getRecordDate = (tenant, allocation) =>
  allocation?.keyHandoverDate ||
  allocation?.createdAt ||
  allocation?.allocationDate ||
  tenant?.createdAt ||
  null;

const isWithinDateRange = (dateValue, range) => {
  if (range === "all") return true;

  if (!dateValue) return false;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  const start = new Date(now);

  if (range === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else if (range === "3months") {
    start.setMonth(start.getMonth() - 3);
  } else if (range === "6months") {
    start.setMonth(start.getMonth() - 6);
  } else if (range === "year") {
    start.setFullYear(start.getFullYear() - 1);
  }

  return date >= start && date <= now;
};

const getStatus = (tenant, allocation) => {
  const raw =
    tenant?.maintenanceStatus ||
    tenant?.condition ||
    tenant?.statusLabel ||
    allocation?.maintenanceStatus ||
    allocation?.condition ||
    "";

  const value = String(raw).trim().toLowerCase();

  if (value.includes("good")) {
    return { label: "Good", className: "bg-green-100 text-green-800" };
  }

  if (value.includes("okay") || value.includes("ok")) {
    return { label: "Okay", className: "bg-lime-100 text-lime-800" };
  }

  if (
    value.includes("average") ||
    value.includes("attention") ||
    value.includes("complaint")
  ) {
    return {
      label: value.includes("complaint") ? "Complaint" : "Attention needed",
      className: "bg-red-100 text-red-800",
    };
  }

  return {
    label: "Not rated",
    className: "bg-gray-100 text-gray-700",
  };
};

const isInCurrentMonth = (dateValue) => {
  if (!dateValue) return false;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return (
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
};

const getPaymentCardTheme = (paymentState) => {
  if (paymentState === "vacated") {
    return {
      key: "vacated",
      label: "Inactive / Vacated",
      cardClass: "bg-gray-50 border-gray-300",
      badgeClass: "bg-gray-500 text-white",
    };
  }
  if (paymentState === "paid") {
    return {
      key: "paid",
      label: "Paid (Rent & Maintenance)",
      cardClass: "bg-green-50 border-green-400",
      badgeClass: "bg-green-600 text-white",
    };
  }
  if (paymentState === "partial") {
    return {
      key: "partial",
      label: "Partial / Pending",
      cardClass: "bg-yellow-50 border-yellow-400",
      badgeClass: "bg-yellow-500 text-white",
    };
  }
  if (paymentState === "unpaid") {
    return {
      key: "unpaid",
      label: "Unpaid",
      cardClass: "bg-red-50 border-red-400",
      badgeClass: "bg-red-600 text-white",
    };
  }
  return {
    key: "none",
    label: "Not Allocated",
    cardClass: "bg-white border-gray-200",
    badgeClass: "bg-gray-200 text-gray-700",
  };
};

const resolveMonthlyPaymentState = ({
  hasAllocation,
  rentPayment,
  maintenanceItems = [],
}) => {
  if (!hasAllocation && !rentPayment && maintenanceItems.length === 0) {
    return getPaymentCardTheme("none");
  }

  let rentState = "none";
  if (rentPayment) {
    const rawStatus = String(rentPayment.status || "")
      .trim()
      .toLowerCase();
    const paidAmount = Number(rentPayment.paidAmount || 0);
    const dueAmount = Number(rentPayment.dueAmount ?? 0);

    if (rawStatus === "paid" || (paidAmount > 0 && dueAmount === 0)) {
      rentState = "paid";
    } else if (rawStatus === "partial") {
      rentState = "partial";
    } else if (rawStatus === "overdue") {
      rentState = "unpaid";
    } else if (paidAmount > 0 && dueAmount > 0) {
      rentState = "partial";
    } else {
      rentState = "unpaid";
    }
  } else if (hasAllocation) {
    rentState = "unpaid";
  }

  let maintenanceState = "none";
  if (maintenanceItems.length > 0) {
    const paidCount = maintenanceItems.filter(
      (item) =>
        String(item.status || "")
          .trim()
          .toLowerCase() === "paid",
    ).length;

    if (paidCount === maintenanceItems.length) {
      maintenanceState = "paid";
    } else if (paidCount > 0) {
      maintenanceState = "partial";
    } else {
      maintenanceState = "unpaid";
    }
  }

  const activeStates = [rentState, maintenanceState].filter(
    (state) => state !== "none",
  );

  if (activeStates.length === 0) return getPaymentCardTheme("none");
  if (activeStates.every((state) => state === "paid")) {
    return getPaymentCardTheme("paid");
  }
  if (activeStates.every((state) => state === "unpaid")) {
    return getPaymentCardTheme("unpaid");
  }
  return getPaymentCardTheme("partial");
};

const Dashboard360 = () => {
  const api = useApi();
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();

  const [tenants, setTenants] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [houses, setHouses] = useState([]);
  const [rentPayments, setRentPayments] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedProperty, setSelectedProperty] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [membersModalProperty, setMembersModalProperty] = useState(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("/api/tenant/list"),
        api.get("/api/allocation/all"),
        api.get("/api/allocation/houses-status"),
        api.get("/api/rent-payment"),
        api.get("/api/sendoff/all"),
      ]);

      if (cancelled) return;

      const [
        tenantResult,
        allocationResult,
        houseResult,
        rentPaymentResult,
        maintenanceResult,
      ] = results;

      const failedLabels = [];

      if (tenantResult.status === "fulfilled") {
        setTenants(getArray(tenantResult.value));
      } else {
        console.error("Dashboard 360 tenants fetch failed:", tenantResult.reason);
        failedLabels.push("tenants");
      }

      if (allocationResult.status === "fulfilled") {
        setAllocations(getArray(allocationResult.value));
      } else {
        console.error(
          "Dashboard 360 allocations fetch failed:",
          allocationResult.reason,
        );
        failedLabels.push("allocations");
      }

      if (houseResult.status === "fulfilled") {
        setHouses(getArray(houseResult.value));
      } else {
        console.error("Dashboard 360 houses fetch failed:", houseResult.reason);
        failedLabels.push("houses");
      }

      if (rentPaymentResult.status === "fulfilled") {
        setRentPayments(getArray(rentPaymentResult.value));
      } else {
        console.error(
          "Dashboard 360 rent payments fetch failed:",
          rentPaymentResult.reason,
        );
        failedLabels.push("rent payments");
      }

      if (maintenanceResult.status === "fulfilled") {
        setMaintenanceRecords(getArray(maintenanceResult.value));
      } else {
        console.error(
          "Dashboard 360 maintenance fetch failed:",
          maintenanceResult.reason,
        );
        failedLabels.push("maintenance");
      }

      if (failedLabels.length > 0) {
        setError(
          `Unable to load some Dashboard 360 data (${failedLabels.join(", ")}). Please try again.`,
        );
      }

      setLoading(false);
    };

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, [api, isLoaded, isSignedIn]);

  const tenantCards = useMemo(() => {
    const matchedAllocationIds = new Set();
    const currentMonthMaintenance = maintenanceRecords.filter((item) =>
      isInCurrentMonth(item.handoverDate || item.createdAt),
    );

    const findMonthlySignals = (tenant, allocation, houseNumber) => {
      const allocationId = getId(allocation?._id ?? allocation?.id);
      const tenantId = getId(tenant?._id ?? tenant?.id ?? allocation?.tenantId);
      const normName = String(
        tenant?.tenantName || tenant?.name || allocation?.tenantName || "",
      )
        .trim()
        .toLowerCase();
      const normHouse = String(houseNumber || "").trim().toLowerCase();

      const rentPayment = rentPayments.find((payment) => {
        const payAllocId = getId(payment.allocationId);
        if (allocationId && payAllocId && payAllocId === allocationId) {
          return true;
        }
        const payTenantId = getId(payment.tenantId);
        if (tenantId && payTenantId && payTenantId === tenantId) {
          return true;
        }
        return (
          normName &&
          String(payment.tenantName || "")
            .trim()
            .toLowerCase() === normName
        );
      });

      const maintenanceItems = currentMonthMaintenance.filter((item) => {
        const itemTenantId = getId(item.tenantId);
        if (tenantId && itemTenantId && itemTenantId === tenantId) return true;
        const itemHouse = String(item.houseNumber || "").trim().toLowerCase();
        if (normHouse && itemHouse && itemHouse === normHouse) return true;
        return (
          normName &&
          String(item.tenantName || "")
            .trim()
            .toLowerCase() === normName
        );
      });

      const isVacated =
        tenant?.status === "Inactive / Vacated" ||
        allocation?.status === "Vacated";

      if (isVacated) {
        return getPaymentCardTheme("vacated");
      }

      return resolveMonthlyPaymentState({
        hasAllocation: allocation?.status === "Active",
        rentPayment,
        maintenanceItems,
      });
    };

    const cardsFromTenants = tenants.map((tenant) => {
      const allocation = allocations.find((item) => {
        const allocationTenantId = getId(item.tenantId);
        const tenantId = getId(tenant._id ?? tenant.id);

        if (allocationTenantId && tenantId) {
          return allocationTenantId === tenantId;
        }

        return (
          String(item.tenantName ?? item.name ?? "")
            .trim()
            .toLowerCase() ===
          String(tenant.tenantName ?? tenant.name ?? "")
            .trim()
            .toLowerCase()
        );
      });

      if (allocation) {
        matchedAllocationIds.add(getId(allocation._id ?? allocation.id));
      }

      const house = houses.find((item) => {
        const allocationHouseId = getId(allocation?.houseId);
        const houseId = getId(item._id ?? item.id);

        return allocationHouseId && houseId === allocationHouseId;
      });

      const propertyRecord = {
        ...house,
        ...allocation,
        ...tenant,
        houseNumber:
          allocation?.houseNumber ||
          house?.houseNumber ||
          tenant?.houseNumber ||
          "",
        district:
          house?.district || allocation?.district || tenant?.district || "",
        state: house?.state || allocation?.state || tenant?.state || "",
        city: house?.city || allocation?.city || tenant?.city || "",
      };

      return {
        tenant,
        allocation,
        house,
        propertyRecord,
        name:
          tenant.tenantName ||
          tenant.name ||
          allocation?.tenantName ||
          "Unnamed tenant",
        phone: tenant.phone || tenant.phoneNumber || allocation?.phone || "",
        photo: tenant.photoFile || tenant.photo || "",
        propertyName: getPropertyName(propertyRecord),
        location: getLocation(propertyRecord),
        state: propertyRecord.state,
        district: propertyRecord.district,
        rent:
          allocation?.rentAmount ??
          house?.rentAmount ??
          tenant?.rentAmount ??
          null,
        maintenance:
          allocation?.maintenanceAmount ??
          allocation?.maintenanceExpense ??
          tenant?.maintenanceAmount ??
          tenant?.maintenanceExpense ??
          null,
        date: getRecordDate(tenant, allocation),
        status: getStatus(tenant, allocation),
        paymentTheme: findMonthlySignals(
          tenant,
          allocation,
          propertyRecord.houseNumber,
        ),
        id: getId(tenant._id ?? tenant.id),
      };
    });

    // Include manual allocations (e.g. tenantId: null) that do not have a Tenant document.
    const manualAllocationCards = allocations
      .filter(
        (allocation) =>
          !allocation.isDeleted &&
          allocation.status === "Active" &&
          !matchedAllocationIds.has(getId(allocation._id ?? allocation.id)),
      )
      .map((allocation) => {
        const house = houses.find((item) => {
          const allocationHouseId = getId(allocation?.houseId);
          const houseId = getId(item._id ?? item.id);
          return allocationHouseId && houseId === allocationHouseId;
        });

        const propertyRecord = {
          ...house,
          ...allocation,
          houseNumber:
            allocation?.houseNumber || house?.houseNumber || "",
          district: house?.district || allocation?.district || "",
          state: house?.state || allocation?.state || "",
          city: house?.city || allocation?.city || "",
        };

        return {
          tenant: null,
          allocation,
          house,
          propertyRecord,
          name: allocation.tenantName || "Unnamed tenant",
          phone: allocation.phone || "",
          photo: allocation.tenantId?.photoFile || "",
          propertyName: getPropertyName(propertyRecord),
          location: getLocation(propertyRecord),
          state: propertyRecord.state,
          district: propertyRecord.district,
          rent: allocation?.rentAmount ?? house?.rentAmount ?? null,
          maintenance:
            allocation?.maintenanceAmount ??
            allocation?.maintenanceExpense ??
            null,
          date: getRecordDate(null, allocation),
          status: getStatus(null, allocation),
          paymentTheme: findMonthlySignals(
            null,
            allocation,
            propertyRecord.houseNumber,
          ),
          id: getId(allocation.tenantId) || "",
        };
      });

    return [...cardsFromTenants, ...manualAllocationCards];
  }, [tenants, allocations, houses, rentPayments, maintenanceRecords]);

  const states = useMemo(
    () =>
      [
        ...new Set(tenantCards.map((card) => card.state).filter(Boolean)),
      ].sort(),
    [tenantCards],
  );

  const districts = useMemo(
    () =>
      [
        ...new Set(
          tenantCards
            .filter((card) => !selectedState || card.state === selectedState)
            .map((card) => card.district)
            .filter(Boolean),
        ),
      ].sort(),
    [tenantCards, selectedState],
  );

  const properties = useMemo(
    () =>
      [
        ...new Set(
          tenantCards
            .filter(
              (card) =>
                (!selectedState || card.state === selectedState) &&
                (!selectedDistrict || card.district === selectedDistrict),
            )
            .map((card) => card.propertyName)
            .filter((name) => name !== "Property not specified"),
        ),
      ].sort(),
    [tenantCards, selectedState, selectedDistrict],
  );

  const filteredCards = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tenantCards.filter((card) => {
      const matchesSearch =
        !query ||
        card.name.toLowerCase().includes(query) ||
        card.phone.toLowerCase().includes(query) ||
        card.propertyName.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (!selectedState || card.state === selectedState) &&
        (!selectedDistrict || card.district === selectedDistrict) &&
        (!selectedProperty || card.propertyName === selectedProperty) &&
        isWithinDateRange(card.date, dateRange)
      );
    });
  }, [
    tenantCards,
    search,
    selectedState,
    selectedDistrict,
    selectedProperty,
    dateRange,
  ]);

  const isSharedHouseCard = (card) => {
    if (card?.allocation?.status !== "Active") return false;
    if (card?.house?.allowsMultipleTenants) return true;
    const suitability = String(
      card?.house?.suitableFor || card?.propertyRecord?.suitableFor || "",
    )
      .trim()
      .toLowerCase();
    return (
      suitability.includes("shared") ||
      suitability.includes("group living") ||
      suitability.includes("bachelor") ||
      suitability.includes("bachelorette")
    );
  };

  const hasPositiveMaintenance = (value) => {
    if (value === null || value === undefined || value === "") return false;
    const numeric = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(numeric) && numeric > 0;
  };

  const displayCards = useMemo(() => {
    const sharedGroups = new Map();
    const standaloneCards = [];

    filteredCards.forEach((card) => {
      const houseKey =
        getId(card.house?._id ?? card.house?.id ?? card.allocation?.houseId) ||
        (card.propertyName !== "Property not specified"
          ? `name:${String(card.propertyName).trim().toLowerCase()}`
          : "");

      if (isSharedHouseCard(card) && houseKey) {
        if (!sharedGroups.has(houseKey)) {
          sharedGroups.set(houseKey, []);
        }
        sharedGroups.get(houseKey).push(card);
      } else {
        standaloneCards.push({ ...card, isSharedGroup: false, members: [] });
      }
    });

    const groupedSharedCards = Array.from(sharedGroups.entries()).map(
      ([houseKey, members]) => {
        const first = members[0];
        const house = first.house;
        const memberStates = members.map((m) => m.paymentTheme?.key || "unpaid");
        let combinedTheme = getPaymentCardTheme("partial");
        if (memberStates.every((s) => s === "paid")) {
          combinedTheme = getPaymentCardTheme("paid");
        } else if (memberStates.every((s) => s === "unpaid")) {
          combinedTheme = getPaymentCardTheme("unpaid");
        }

        const singleRoomRent =
          house?.rentAmount != null && String(house.rentAmount).trim() !== ""
            ? Number(String(house.rentAmount).replace(/,/g, ""))
            : first.rent;

        const totalMaintenance = members.find((m) =>
          hasPositiveMaintenance(m.maintenance),
        )?.maintenance;

        return {
          ...first,
          id: `shared-${houseKey}`,
          isSharedGroup: true,
          members,
          memberCount: members.length,
          capacity: house?.capacity ?? null,
          name: first.propertyName,
          phone: `${members.length} Member${members.length === 1 ? "" : "s"}`,
          rent: singleRoomRent,
          maintenance: totalMaintenance ?? house?.maintenance ?? null,
          paymentTheme: combinedTheme,
        };
      },
    );

    return [...groupedSharedCards, ...standaloneCards];
  }, [filteredCards]);

  const vacantHouses = useMemo(() => {
    return houses.filter((house) => {
      const status = String(house.status || house.occupancyStatus || "")
        .toLowerCase()
        .trim();

      const isVacant =
        status === "vacant" ||
        status === "available" ||
        status === "partially-occupied" ||
        house.isOccupied === false ||
        (house.allowsMultipleTenants && Number(house.vacantSlots) > 0);

      const matchesState = !selectedState || house.state === selectedState;
      const matchesDistrict =
        !selectedDistrict || house.district === selectedDistrict;
      const matchesProperty =
        !selectedProperty || getPropertyName(house) === selectedProperty;

      const matchesSearch =
        !search ||
        getPropertyName(house).toLowerCase().includes(search.toLowerCase()) ||
        getLocation(house).toLowerCase().includes(search.toLowerCase());

      return (
        isVacant &&
        matchesState &&
        matchesDistrict &&
        matchesProperty &&
        matchesSearch
      );
    });
  }, [houses, selectedState, selectedDistrict, selectedProperty, search]);

  const resetFilters = () => {
    setSearch("");
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedProperty("");
    setDateRange("all");
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading your session...
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Please sign in to view Dashboard 360.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="ml-0 md:ml-64 flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <Header title="Dashboard 360" showBack />

        <main className="space-y-5 p-4 md:p-6">
          <section className="rounded-2xl bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Property & Tenant Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Filter properties and review tenant information.
                </p>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm
                  font-medium text-gray-700 hover:bg-gray-50"
              >
                Reset filters
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tenant or property..."
                  className="w-full min-w-0 rounded-xl border border-gray-200 px-3 py-2.5
                    outline-none focus:border-blue-500 focus:ring-2
                    focus:ring-blue-100 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition shrink-0"
              >
                <span>Filter</span>
                {[
                  selectedState,
                  selectedDistrict,
                  selectedProperty,
                  dateRange !== "all" ? dateRange : "",
                ].filter(Boolean).length > 0 && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                    {[
                      selectedState,
                      selectedDistrict,
                      selectedProperty,
                      dateRange !== "all" ? dateRange : "",
                    ].filter(Boolean).length}
                  </span>
                )}
              </button>
            </div>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <select
                  value={selectedState}
                  onChange={(event) => {
                    setSelectedState(event.target.value);
                    setSelectedDistrict("");
                    setSelectedProperty("");
                  }}
                  className="min-w-0 rounded-xl border border-gray-200 bg-white
                    px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All states</option>
                  {states.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedDistrict}
                  onChange={(event) => {
                    setSelectedDistrict(event.target.value);
                    setSelectedProperty("");
                  }}
                  className="min-w-0 rounded-xl border border-gray-200 bg-white
                    px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All districts</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedProperty}
                  onChange={(event) => setSelectedProperty(event.target.value)}
                  className="min-w-0 rounded-xl border border-gray-200 bg-white
                    px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All properties</option>
                  {properties.map((property) => (
                    <option key={property} value={property}>
                      {property}
                    </option>
                  ))}
                </select>

                <select
                  value={dateRange}
                  onChange={(event) => setDateRange(event.target.value)}
                  className="min-w-0 rounded-xl border border-gray-200 bg-white
                    px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="all">All dates</option>
                  <option value="month">Current month</option>
                  <option value="3months">Last 3 months</option>
                  <option value="6months">Last 6 months</option>
                  <option value="year">Last year</option>
                </select>
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#4D9EFF] p-5 text-center text-white shadow-sm">
              <p className="text-sm">Tenants found</p>
              <p className="mt-1 text-3xl font-bold">{filteredCards.length}</p>
            </div>

            <div className="rounded-xl bg-[#4D9EFF] p-5 text-center text-white shadow-sm">
              <p className="text-sm">Ready to Occupy</p>
              <p className="mt-1 text-3xl font-bold">{vacantHouses.length}</p>
            </div>

            <div className="rounded-xl bg-[#4D9EFF] p-5 text-center text-white shadow-sm">
              <p className="text-sm">Properties represented</p>
              <p className="mt-1 text-3xl font-bold">
                {new Set(filteredCards.map((card) => card.propertyName)).size}
              </p>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500">
              Loading tenant and property data...
            </div>
          ) : (
            <>
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-gray-800">
                      Tenant Details
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-700">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-400 bg-green-50 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-green-600" />
                        Both Paid
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400 bg-yellow-50 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-yellow-500" />
                        Partial / Pending
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400 bg-red-50 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-red-600" />
                        Unpaid
                      </span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {displayCards.length} card(s)
                  </span>
                </div>

                {displayCards.length === 0 ? (
                  <div className="rounded-xl bg-white p-8 text-center text-gray-500">
                    No tenant records match these filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {displayCards.map((card, index) => {
                      const showMaintenance = hasPositiveMaintenance(
                        card.maintenance,
                      );
                      return (
                        <article
                          key={card.id || `${card.name}-${index}`}
                          className={`overflow-hidden rounded-2xl border-2 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                            card.paymentTheme?.cardClass ||
                            "bg-white border-gray-200"
                          }`}
                        >
                          <div className="flex items-center gap-3 p-4">
                            {card.isSharedGroup ? (
                              <div
                                className="flex h-14 w-14 shrink-0 items-center
                                justify-center rounded-full bg-indigo-100 text-2xl"
                              >
                                🏘️
                              </div>
                            ) : card.photo ? (
                              <img
                                src={card.photo}
                                alt={card.name}
                                className="h-14 w-14 rounded-full border
                                  border-gray-200 object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <div
                                className="flex h-14 w-14 shrink-0 items-center
                                justify-center rounded-full bg-blue-50 text-2xl"
                              >
                                👤
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate font-bold text-gray-800">
                                {card.isSharedGroup
                                  ? `${card.propertyName} (Shared Living)`
                                  : card.name}
                              </h3>
                              <p className="truncate text-sm text-gray-600">
                                {card.isSharedGroup
                                  ? `${card.memberCount}${card.capacity ? `/${card.capacity}` : ""} Member${card.memberCount === 1 ? "" : "s"}`
                                  : card.phone || "No phone number"}
                              </p>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-xs
                                font-semibold ${card.paymentTheme?.badgeClass || card.status.className}`}
                            >
                              {card.paymentTheme?.label || card.status.label}
                            </span>
                          </div>

                          <div className="space-y-3 px-4 pb-4">
                            <div className="rounded-lg bg-white/80 p-3">
                              <p className="text-xs text-gray-500">Property</p>
                              <p className="font-semibold text-gray-800">
                                {card.propertyName}
                              </p>
                              <p className="text-sm text-gray-600">
                                {card.location}
                              </p>
                              {card.district && (
                                <p className="text-sm text-gray-600">
                                  {card.district}
                                  {card.state ? `, ${card.state}` : ""}
                                </p>
                              )}
                            </div>

                            <div
                              className={`grid gap-3 ${
                                showMaintenance ? "grid-cols-2" : "grid-cols-1"
                              }`}
                            >
                              <div className="rounded-lg border border-gray-200/80 bg-white/80 p-3">
                                <p className="text-xs text-gray-500">
                                  {card.isSharedGroup
                                    ? "Room / Property rent"
                                    : "Monthly rent"}
                                </p>
                                <p className="mt-1 font-bold text-gray-800">
                                  {card.rent != null
                                    ? `₹${Number(card.rent).toLocaleString("en-IN")}`
                                    : "Not available"}
                                </p>
                              </div>

                              {showMaintenance && (
                                <div className="rounded-lg border border-gray-200/80 bg-white/80 p-3">
                                  <p className="text-xs text-gray-500">
                                    Maintenance
                                  </p>
                                  <p className="mt-1 font-bold text-gray-800">
                                    ₹
                                    {Number(
                                      String(card.maintenance).replace(/,/g, ""),
                                    ).toLocaleString("en-IN")}
                                  </p>
                                </div>
                              )}
                            </div>

                            {card.isSharedGroup ? (
                              <button
                                type="button"
                                onClick={() => setMembersModalProperty(card)}
                                className="w-full rounded-lg bg-indigo-600 px-4 py-2
                                  text-sm font-semibold text-white hover:bg-indigo-700 transition"
                              >
                                View Members ({card.memberCount})
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  card.id && navigate(`/tenant-summary/${card.id}`)
                                }
                                disabled={!card.id}
                                className="w-full rounded-lg bg-white/90 px-4 py-2
                                  text-sm font-semibold text-blue-700 border border-blue-200
                                  hover:bg-blue-50 disabled:cursor-not-allowed
                                  disabled:opacity-60"
                              >
                                {card.id
                                  ? "View Tenant Details"
                                  : "Manual Allocation"}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-gray-800">
                    Ready to Occupy Properties
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-green-400 bg-green-50 px-3 py-0.5 text-xs font-semibold text-green-700">
                    <span className="h-2 w-2 rounded-full bg-green-600" />
                    {vacantHouses.length} ready
                  </span>
                </div>

                {vacantHouses.length === 0 ? (
                  <div className="rounded-xl bg-white p-6 text-sm text-gray-500">
                    All properties are currently occupied.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {vacantHouses.map((house, index) => (
                      <article
                        key={getId(house._id ?? house.id) || index}
                        className="rounded-xl border-2 border-green-300 bg-green-50 p-4 shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-12 w-12 shrink-0 items-center
                            justify-center rounded-xl bg-white text-2xl border border-green-200"
                          >
                            🏠
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-gray-800 truncate">
                              {getPropertyName(house)}
                            </h3>
                            <p className="text-sm text-gray-600 truncate">
                              {getLocation(house)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              house.status === "partially-occupied"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-green-600 text-white"
                            }`}
                          >
                            {house.allowsMultipleTenants && house.capacity != null
                              ? `${house.occupiedSlots ?? house.activeTenantCount ?? 0}/${house.capacity} Occupied · ${house.vacantSlots ?? 0} Ready to Occupy`
                              : "Ready to Occupy"}
                          </span>
                          <span className="font-semibold text-gray-800">
                            {house.rentAmount != null
                              ? `₹${Number(house.rentAmount).toLocaleString("en-IN")}`
                              : "Rent not available"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate("/welcomekey-handover")}
                          className="mt-3 w-full rounded-lg bg-green-600 hover:bg-green-700 text-white py-2 text-xs font-semibold transition"
                        >
                          Allocate New Tenant
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      {/* Shared / Group Living Member List Popup */}
      {membersModalProperty && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
          onClick={() => setMembersModalProperty(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-xl flex flex-col max-h-[85dvh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b p-4">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-gray-900 truncate">
                  {membersModalProperty.propertyName} — Members
                </h3>
                <p className="text-xs text-gray-500 truncate">
                  {membersModalProperty.location} ·{" "}
                  {membersModalProperty.memberCount} Member
                  {membersModalProperty.memberCount === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMembersModalProperty(null)}
                className="rounded-lg px-2.5 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100"
                aria-label="Close members list"
              >
                ✕
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-2.5">
              {membersModalProperty.members.map((member, idx) => (
                <div
                  key={member.id || `${member.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {member.name}
                    </p>
                    <p className="text-sm text-gray-600 truncate">
                      {member.phone || "No mobile number"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        member.paymentTheme?.badgeClass ||
                        "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {member.paymentTheme?.label || "Unpaid"}
                    </span>
                    {member.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setMembersModalProperty(null);
                          navigate(`/tenant-summary/${member.id}`);
                        }}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        View Profile
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t p-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMembersModalProperty(null)}
                className="rounded-lg bg-gray-200 hover:bg-gray-300 px-4 py-2 text-sm font-medium text-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard360;
