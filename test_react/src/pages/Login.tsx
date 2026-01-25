import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";
import { useLogin, useVerifyOtp } from "@/queries/auth.queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/schemas/auth.schema";
import { LoginInput, OtpInput, otpSchema } from "@/models/auth.type";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/auth/AuthContext";

function Login() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const verifyOtpMutation = useVerifyOtp();

  const { setSession } = useAuth();

  const [step, setStep] = useState<"login" | "otp">("login");
  const [challengeId, setChallengeId] = useState<string>("");

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const otpForm = useForm<OtpInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const onLoginSubmit: SubmitHandler<LoginInput> = async (data) => {
    const { email, password } = data as LoginInput;
    const res = await loginMutation.mutateAsync({ email, password });
    const { requires2FA, challengeId } = res.data;
    if (requires2FA) {
      setChallengeId(challengeId);
      setStep("otp");
    }
  };

  const onOtpSubmit: SubmitHandler<OtpInput> = async (data) => {
    const { otp } = data as OtpInput;
    const sessionData = await verifyOtpMutation.mutateAsync({
      challengeId,
      otp,
    });
    setSession(sessionData);
    navigate("/", { replace: true });
  };

  return (
    <div className="h-full flex justify-center items-center">
      <div className="h-full w-full max-w-112.5 py-14 px-7">
        <div>
          <h2 className="mb-4 text-4xl">Login</h2>
          <p className="mb-4 text-xs">
            Non hai un account?
            <Link
              to="/auth/signup"
              className="ps-1.5 text-(--color-secondary) hover:underline"
            >
              Registrati
            </Link>
          </p>
        </div>
        <div className="py-4 border-sky-500">
          {step === "login" && (
            <form
              noValidate
              onSubmit={loginForm.handleSubmit(onLoginSubmit)}
              className="space-y-4"
            >
              {step === "login" && (
                <>
                  <FormField
                    control={loginForm.control}
                    name="email"
                    label="Email"
                    type="email"
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    label="Password"
                    type="password"
                  />
                </>
              )}

              <Button
                type="submit"
                disabled={loginForm.formState.isSubmitting}
                className="w-full h-10.5 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
              >
                {loginForm.formState.isSubmitting ? <Spinner /> : "Accedi"}
              </Button>
            </form>
          )}
          {step === "otp" && (
            <form
              noValidate
              onSubmit={otpForm.handleSubmit(onOtpSubmit)}
              className="space-y-4"
            >
              <FormField
                control={otpForm.control}
                name="otp"
                label="Codice OTP"
                type="text"
              />
              <Button
                type="submit"
                disabled={otpForm.formState.isSubmitting}
                className="w-full h-10.5 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
              >
                {otpForm.formState.isSubmitting ? <Spinner /> : "Accedi"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
