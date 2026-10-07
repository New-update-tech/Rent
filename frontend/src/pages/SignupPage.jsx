import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSignUp, useUser } from "@clerk/clerk-react";

import AuthLayout from "../components/layout/AuthLayout";
import Divider from "../components/auth/Divider";
import FormRow from "../components/auth/FormRow";
import InputField from "../components/auth/InputField";
import PasswordInput from "../components/auth/PasswordInput";
import PrimaryButton from "../components/auth/PrimaryButton";
// import SignupHeader from "../components/auth/SignupHeader";
import SocialButtons from "../components/auth/SocialButtons";
import TermsCheckbox from "../components/auth/TermsCheckbox";
import VerifyOtpPage from "./VerifyOtpPage";

const SignupPage = () => {
  const { signUp, setActive, isLoaded } = useSignUp();

  const { isSignedIn } = useUser();
  const navigate = useNavigate();

  // 🔐 Redirect if already logged in
  useEffect(() => {
    if (isSignedIn) {
      navigate("/dashboard");
    }
  }, [isSignedIn, navigate]);

  // 🧠 State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isVerifying, setVerifying] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [success, setSuccess] = useState(false);
  const [accountExists, setAccountExists] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!isLoaded) return null;

  // 📝 HANDLE SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setAccountExists(false);

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    try {
      await signUp.create({
        firstName,
        lastName,
        emailAddress: email,
        password,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      setVerifying(true);
    } catch (err) {
      const error = err.errors?.[0];

      // 🔥 Existing account
      if (error?.code === "form_identifier_exists") {
        setAccountExists(true);
      } else {
        setErrorMessage(error?.message || "Signup failed");
      }
    }
  };

  // 🔢 HANDLE OTP VERIFY
  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join("");

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (result.status === "complete") {
        setSuccess(true);

        await setActive({
          session: result.createdSessionId,
        });

        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      }
    } catch (err) {
      const error = err.errors?.[0];

      if (
        error?.code === "verification_already_verified" ||
        error?.message?.includes("already been verified")
      ) {
        setSuccess(true);

        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        setErrorMessage("Invalid OTP. Try again.");
      }
    }
  };

  return (
    <AuthLayout>
      {isVerifying ? (
        <VerifyOtpPage
          otp={otp}
          setOtp={setOtp}
          handleVerify={handleVerify}
          signUp={signUp}
          success={success}
        />
      ) : (
        <form onSubmit={handleSignup} className="space-y-4">
          <SignupHeader />

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <p className="text-red-400 text-sm text-center">{errorMessage}</p>
          )}

          {/* NAME */}
          <FormRow>
            <InputField
              label="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <InputField
              label="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </FormRow>

          {/* EMAIL + PHONE */}
          <FormRow>
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <InputField
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormRow>

          {/* PASSWORD */}
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <PasswordInput
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <TermsCheckbox />

          {/* SUBMIT */}
          <PrimaryButton type="submit">Create Account</PrimaryButton>

          {/* 🔥 EXISTING USER MESSAGE */}
          {accountExists && (
            <p className="text-yellow-400 text-sm text-center mt-2">
              Already have an account?{" "}
              <span
                className="text-green-400 cursor-pointer underline"
                onClick={() => navigate("/sign-in")}
              >
                Login
              </span>
            </p>
          )}

          {/* DEFAULT LOGIN LINK */}
          <p className="text-sm text-gray-400 text-center mt-2">
            Already have an account?{" "}
            <span
              className="text-green-400 cursor-pointer"
              onClick={() => navigate("/sign-in")}
            >
              Login
            </span>
          </p>

          <Divider />
          <SocialButtons />
        </form>
      )}
    </AuthLayout>
  );
};

export default SignupPage;
