import { useNavigate } from "react-router-dom";
import BusinessSelector from "./BusinessSelector";
import DistrictSelector from "./DistrictSelector";

const TopBar = ({
  businessType,
  setBusinessType,
  selectedDistrict,
  setSelectedDistrict,
  showBusinessSelector = true,
}) => {
  const navigate = useNavigate();

  return (
    <div className="pr-4 pl-4 py-2.5">
      <div className="flex flex-wrap items-center gap-4 px-4 py-2">
        {showBusinessSelector && (
          <BusinessSelector
            businessType={businessType}
            setBusinessType={setBusinessType}
          />
        )}

        <div className="flex-1 min-w-[220px]">
          <DistrictSelector
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
          />
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard-360")}
          className="flex items-center justify-center gap-2 rounded-xl
            bg-emerald-600 px-5 py-3 font-semibold text-white
            shadow-md transition hover:bg-emerald-700
            focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          <span>◉</span>
          <span>Dashboard 360</span>
        </button>
      </div>
    </div>
  );
};

export default TopBar;
