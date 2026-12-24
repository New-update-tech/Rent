import React, { useState } from "react";
import { IoSearch, IoChevronDown, IoClose } from "react-icons/io5";

const DistrictSelector = ({ selectedDistrict, setSelectedDistrict }) => {
  const tamilNaduDistricts = [
    "Ariyalur",
    "Chengalpattu",
    "Chennai",
    "Coimbatore",
    "Cuddalore",
    "Dharmapuri",
    "Dindigul",
    "Erode",
    "Kallakurichi",
    "Kanchipuram",
    "Kanyakumari",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Mayiladuthurai",
    "Nagapattinam",
    "Namakkal",
    "Nilgiris",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Ranipet",
    "Salem",
    "Sivaganga",
    "Tenkasi",
    "Thanjavur",
    "Theni",
    "Tiruvallur",
    "Tiruvarur",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupattur",
    "Tiruppur",
    "Tiruvannamalai",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ];

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredDistricts = tamilNaduDistricts.filter((district) =>
    district.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleSelect = (district) => {
    setSelectedDistrict(district);
    setOpen(false);
    setSearch("");
  };

  const handleClose = () => {
    setOpen(false);
    setSearch("");
  };

  return (
    <>
      {/* District Selector Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex-1 min-w-0 bg-blue-500 text-white
        rounded-2xl px-4 py-3 flex items-center justify-between
        gap-3 shadow-lg cursor-pointer hover:bg-blue-600 transition"
      >
        <span className="flex items-center gap-3 min-w-0">
          <IoSearch className="shrink-0" />
          <span className="truncate">
            {selectedDistrict || "Select District"}
          </span>
        </span>

        <IoChevronDown className="shrink-0" />
      </button>

      {/* District Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[1000] flex items-center
          justify-center bg-black/50 p-4"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="district-modal-title"
            className="w-full max-w-md max-h-[85vh] overflow-hidden
            rounded-2xl bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="flex items-center justify-between
            border-b border-gray-200 p-4"
            >
              <div>
                <h2
                  id="district-modal-title"
                  className="text-lg font-bold text-gray-800"
                >
                  Select District
                </h2>

                <p className="text-sm text-gray-500">Tamil Nadu districts</p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close district selector"
                className="rounded-full p-2 text-gray-500
                hover:bg-gray-100 hover:text-gray-800"
              >
                <IoClose size={24} />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4">
              <div
                className="flex items-center gap-2 rounded-xl
              border border-gray-300 px-3 focus-within:border-blue-500"
              >
                <IoSearch className="text-gray-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search district..."
                  autoFocus
                  className="w-full py-3 text-gray-800 outline-none"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <IoClose size={20} className="text-gray-500" />
                  </button>
                )}
              </div>
            </div>

            {/* District List */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
              {filteredDistricts.length > 0 ? (
                <div className="space-y-1">
                  {filteredDistricts.map((district) => (
                    <button
                      key={district}
                      type="button"
                      onClick={() => handleSelect(district)}
                      className={`w-full flex items-center justify-between
                      rounded-xl px-4 py-3 text-left transition
                      ${
                        selectedDistrict === district
                          ? "bg-blue-100 text-blue-700 font-semibold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <span>{district}</span>

                      {selectedDistrict === district && (
                        <span className="text-blue-600">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-gray-500">
                  No districts found.
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 border-t border-gray-200 p-4">
              <button
                type="button"
                onClick={() => handleSelect("")}
                className="flex-1 rounded-xl border border-gray-300
                px-4 py-3 text-gray-700 hover:bg-gray-100"
              >
                Clear District
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl bg-blue-500 px-4 py-3
                font-semibold text-white hover:bg-blue-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DistrictSelector;
