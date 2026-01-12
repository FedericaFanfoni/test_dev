import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { useLogin, useVerifyOtp } from "@/queries/auth.queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { loginSchema } from "shared-schemas";
import { LoginInput, OtpInput, otpSchema } from "@/models/auth.type";
import { Route as Signup } from "./signup";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/auth/AuthContext";
import { router } from "@/router";

export const Route = createFileRoute("/_public/login")({
  component: Login,
});

function Login() {
  const loginMutation = useLogin();
  const verifyOtpMutation = useVerifyOtp();

  const { setSession } = useAuth();

  const [step, setStep] = useState<"login" | "otp">("login");
  const [challengeId, setChallengeId] = useState<string>("");

  const { control, handleSubmit, formState } = useForm<LoginInput | OtpInput>({
    resolver: zodResolver(step === "login" ? loginSchema : otpSchema),
    defaultValues: {
      email: "",
      password: "",
      otp: "",
    },
  });

  const onSubmit: SubmitHandler<LoginInput | OtpInput> = async (data) => {
    if (step === "login") {
      const { email, password } = data as LoginInput;
      const res = await loginMutation.mutateAsync({ email, password });
      const { requires2FA, challengeId } = res.data;
      if (requires2FA) {
        setChallengeId(challengeId);
        setStep("otp");
      }
    } else {
      const { otp } = data as OtpInput;
      const sessionData = await verifyOtpMutation.mutateAsync({ challengeId, otp });
      setSession(sessionData);
      router.navigate({ to: "/" });
    }
  };

  return (
    <div className="h-full flex justify-center items-center">
      <div className="h-full w-full max-w-112.5 py-14 px-7">
        <div>
          <h2 className="mb-4 text-4xl">Login</h2>
          <p className="mb-4 text-xs">
            Non hai un account?
            <Link
              to={Signup.to}
              className="ps-1.5 text-(--color-secondary) hover:underline"
            >
              Registrati
            </Link>
          </p>
        </div>
        <div className="py-4 border-sky-500">
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            {step === "login" && (
              <>
                <FormField
                  control={control}
                  name="email"
                  label="Email"
                  type="email"
                />
                <FormField
                  control={control}
                  name="password"
                  label="Password"
                  type="password"
                />
              </>
            )}
            {step === "otp" && (
              <FormField
                control={control}
                name="otp"
                label="Codice OTP"
                type="text"
              />
            )}
            <Button
              type="submit"
              disabled={formState.isSubmitting}
              className="w-full h-10.5 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              {/* {loginMutation.isPending ? <Spinner /> : "Accedi"} */}
              {formState.isSubmitting ? (
                <Spinner />
              ) : step === "login" ? (
                "Accedi"
              ) : (
                "Verifica codice"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
