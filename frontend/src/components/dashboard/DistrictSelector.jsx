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
    "Kanchipuram",
    "Kanyakumari",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Nagapattinam",
    "Namakkal",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Salem",
    "Sivaganga",
    "Tiruppur",
    "Theni",
    "Thiruvallur",
    "Thiruvarur",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ];

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredDistricts = tamilNaduDistricts.filter((district) =>
    district.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="flex-1 bg-blue-500 text-white rounded-2xl px-4 py-3 flex items-center justify-between shadow-lg cursor-pointer hover:bg-blue-600 transition"
      >
        <div className="flex items-center gap-3">
          <IoSearch />

          <span>{selectedDistrict || "Select District"}</span>
        </div>

        <IoChevronDown />
      </div>

      {/* Paste your District Modal here */}
    </>
  );
};

export default DistrictSelector;
