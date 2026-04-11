import AuthLayout from "../components/layout/AuthLayout";
import Divider from "../components/auth/Divider";
import FormRow from "../components/auth/FormRow";
import InputField from "../components/auth/InputField";
import PasswordInput from "../components/auth/PasswordInput";
import PrimaryButton from "../components/auth/PrimaryButton";
import SignupHeader from "../components/auth/SignupHeader";
import SocialButtons from "../components/auth/SocialButtons";
import TermsCheckbox from "../components/auth/TermsCheckbox";

const SignupPage = () => {
  return (
    <AuthLayout>
      <div className="space-y-4">
        <SignupHeader />

        <FormRow>
          <InputField label="First name" type="text" placeholder="John Doe" />
          <InputField label="Last name" type="text" placeholder="John Doe" />
        </FormRow>

        <FormRow>
          <InputField
            label="Email"
            type="email"
            placeholder="jhondoe@gmail.com"
          />
          <InputField label="Phone" type="tel" placeholder="1234567891" />
        </FormRow>

        <PasswordInput label="Password" placeholder="***************" />
        <PasswordInput
          label="Confirm Password"
          placeholder="***************"
        />

        <TermsCheckbox />
        <PrimaryButton className="mt-1" />
        <div className="pt-2">
          <Divider />
        </div>
        <SocialButtons />
      </div>
    </AuthLayout>
  );
};

export default SignupPage;
