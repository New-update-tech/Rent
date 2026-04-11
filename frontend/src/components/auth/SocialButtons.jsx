const buttonClasses =
  "w-full h-9 px-3 border border-gray-300 rounded-md flex items-center justify-center text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500";

const SocialButtons = ({ onGoogleClick, onFacebookClick }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={onGoogleClick} className={buttonClasses}>
        <GoogleIcon />
        <span>Google</span>
      </button>

      <button type="button" onClick={onFacebookClick} className={buttonClasses}>
        <FacebookIcon />
        <span>Facebook</span>
      </button>
    </div>
  );
};
