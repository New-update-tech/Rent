import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
const buttonClasses =
  "w-full h-10 px-3 border border-gray-300 rounded-md flex items-center justify-center text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500";

const SocialButtons = ({ onGoogleClick, onFacebookClick }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={onGoogleClick} className={buttonClasses}>
        <FcGoogle size={22} />
      </button>

      <button type="button" onClick={onFacebookClick} className={buttonClasses}>
        <FaFacebook size={22} color="#1877F2" />
      </button>
    </div>
  );
};
export default SocialButtons;
