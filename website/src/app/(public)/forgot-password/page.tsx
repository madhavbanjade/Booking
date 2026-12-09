import { ForgotPasswordForm } from "@/src/components/site/forgot-password-form";
import { PageBanner } from "@/src/components/site/presentation";

export const metadata = { title: "Forgot password" };

const banner = {
  eyebrow: "Account",
  title: "Reset your password",
  description: "Enter the email you signed up with and we will send you a link to choose a new password.",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <PageBanner copy={banner} />
      <section className="site-section">
        <div className="site-container">
          <ForgotPasswordForm />
        </div>
      </section>
    </>
  );
}
