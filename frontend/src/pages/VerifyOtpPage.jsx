import OTPInput from "../components/auth/OTPInput";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/clerk-react";
// import successAnimation from "../assets/success.json";
// import { Lottie } from "lottie-react";

const VerifyOtpPage = () => {
  const navigate = useNavigate();
  const { signIn, setActive } = useSignIn();

  const [otp, setOtp] = useState([]);
  const [timer, setTimer] = useState(50);
  // const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      if (!signIn) {
        alert("Sign-in is not available.");
        return;
      }

      const code = otp.join("");

      if (code.length !== 6) {
        alert("Please enter the 6-digit OTP.");
        return;
      }

      const result = await signIn.attemptSecondFactor({
        strategy: "email_code",
        code,
      });

      console.log("OTP result:", result);

      if (result.status === "complete") {
        await setActive({
          session: result.createdSessionId,
        });

        // setSuccess(true);

        setTimeout(() => {
          navigate("/dashboard", {
            replace: true,
          });
        }, 1500);
      }
    } catch (err) {
      console.error("OTP verification error:", err);

      alert(err.errors?.[0]?.message || "Invalid OTP. Please try again.");
    }
  };

  const handleResend = async () => {
    try {
      if (!signIn) return;

      const emailFactor = signIn.supportedSecondFactors?.find(
        (factor) => factor.strategy === "email_code",
      );

      if (!emailFactor) {
        alert("Email OTP is not available.");
        return;
      }

      await signIn.prepareFirstFactor({
        strategy: "email_code",
        emailAddressId: emailFactor.emailAddressId,
      });

      setTimer(50);
      alert("A new OTP has been sent.");
    } catch (err) {
      console.error("Resend error:", err);

      alert(err.errors?.[0]?.message || "Unable to resend OTP.");
    }
  };

  // if (success) {
  //   return (
  //     <div className="flex flex-col items-center justify-center min-h-screen text-center">
  //       <div className="w-44 h-44">
  //         <Lottie animationData={successAnimation} loop={false} />
  //       </div>

  //       <h2 className="text-2xl font-bold mt-4 text-white">
  //         Verification Successful 🎉
  //       </h2>

  //       <p className="text-gray-400 text-sm mt-2">
  //         Redirecting to dashboard...
  //       </p>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1e3c42] px-4">
      <div className="w-full max-w-md">
        <form onSubmit={handleVerify} className="space-y-6 text-center">
          <h2 className="text-3xl font-bold text-white">Verify Email</h2>

          <p className="text-gray-300 text-sm">
            Enter the OTP sent to your email
          </p>

          <OTPInput
            length={6}
            onChange={(value, index) => {
              setOtp((prev) => {
                const newOtp = [...prev];
                newOtp[index] = value;
                return newOtp;
              });
            }}
          />

          <button
            type="submit"
            className="w-full bg-green-500 py-3 rounded-lg text-white font-semibold hover:bg-green-600 transition"
          >
            Verify
          </button>

          <p className="text-sm text-gray-400">
            Didn't receive the code?{" "}
            {timer > 0 ? (
              <span className="text-gray-500">Resend in {timer}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-green-400 hover:underline"
              >
                Resend
              </button>
            )}
          </p>
        </form>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
