import OTPInput from "../components/auth/OTPInput";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lottie } from "lottie-react";
import successAnimation from "../assets/success.json";

const VerifyOtpPage = ({ otp, setOtp, handleVerify, signIn, success }) => {
  const [timer, setTimer] = useState(50);
  const navigate = useNavigate();

  {
    isSignedIn && (
      <p className="text-yellow-400 text-sm text-center">
        You are already logged in.{" "}
        <span
          className="text-green-400 cursor-pointer underline"
          onClick={() => navigate("/dashboard")}
        >
          Go to Dashboard
        </span>
      </p>
    );
  }

  // ⏳ TIMER
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // 🎉 SUCCESS AUTO REDIRECT (extra safety)
  useEffect(() => {
    if (success) {
      const t = setTimeout(() => {
        navigate("/dashboard");
      }, 2200);

      return () => clearTimeout(t);
    }
  }, [success, navigate]);

  // 🎉 SUCCESS UI WITH LOTTIE
  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-100 text-center">
        {/* LOTTIE */}
        <div className="w-44 h-44">
          <Lottie animationData={successAnimation} loop={false} />
        </div>

        <h2 className="text-2xl font-bold mt-4 text-white">
          Verification Successful 🎉
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Redirecting to dashboard...
        </p>
      </div>
    );
  }

  // 🔢 NORMAL OTP UI
  return (
    <div>
      <form onSubmit={handleVerify} className="space-y-6 text-center">
        <h2 className="text-3xl font-bold text-white">Verify Email</h2>

        <p className="text-gray-300 text-sm">
          Enter the OTP sent to your email
        </p>

        {/* OTP INPUT */}
        <OTPInput
          length={6}
          onChange={(value, index) => {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
          }}
        />

        {/* VERIFY BUTTON */}
        <button
          type="submit"
          className="w-full bg-green-500 py-3 rounded-lg text-white font-semibold hover:bg-green-600 transition"
        >
          Verify
        </button>

        {/* RESEND */}
        <p className="text-sm text-gray-400">
          Didn't receive code?{" "}
          {timer > 0 ? (
            <span className="text-gray-500">Resend in {timer}s</span>
          ) : (
            <span
              className="text-green-400 cursor-pointer hover:underline"
              onClick={async () => {
                try {
                  await signIn.prepareFirstFactor({
                    strategy: "email_code",
                    emailAddressId: signIn.supportedFirstFactors?.find(
                      (factor) => factor.strategy === "email_code",
                    )?.emailAddressId,
                  });
                  setTimer(30);
                } catch (err) {
                  alert(err.errors?.[0]?.message);
                }
              }}
            >
              Resend
            </span>
          )}
        </p>
      </form>
    </div>
  );
};

export default VerifyOtpPage;
