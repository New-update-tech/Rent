import { IoSearch } from "react-icons/io5";
import { IoChevronDown } from "react-icons/io5";

const TopBar = () => {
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
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupattur",
    "Tiruppur",
    "Tiruvallur",
    "Tiruvannamalai",
    "Tiruvarur",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ];
  return (
    <div className="pr-4 pl-4 py-2.5">
      <div className="relative">
        {/* Search Icon */}
        <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white text-lg opacity-80" />

        {/* Select Dropdown */}
        <select className="w-full bg-blue-300 text-white rounded-xl px-10 pr-10 py-2 shadow-md outline-blue-900 appearance-none">
          {tamilNaduDistricts.map((district, index) => (
            <option key={index} value={district}>
              {district}
            </option>
          ))}
        </select>

        {/* Custom Dropdown Icon */}
        <IoChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white text-lg pointer-events-none" />
      </div>
    </div>
  );
};

export default TopBar;
