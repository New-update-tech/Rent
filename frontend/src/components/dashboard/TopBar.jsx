import BusinessSelector from "./BusinessSelector";
import DistrictSelector from "./DistrictSelector";

const TopBar = ({
  businessType,
  setBusinessType,
  selectedDistrict,
  setSelectedDistrict,
  showBusinessSelector = true,
}) => {
  return (
    <div className="pr-4 pl-4 py-2.5">
      <div className="flex gap-4 px-4 py-2">
        {showBusinessSelector && (
          <BusinessSelector
            businessType={businessType}
            setBusinessType={setBusinessType}
          />
        )}

        <DistrictSelector
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
        />
      </div>
    </div>
  );
};

export default TopBar;
