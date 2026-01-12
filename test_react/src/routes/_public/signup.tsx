import { createFileRoute, Link } from "@tanstack/react-router";
import { Route as Login } from "./login";
import { useSignup } from "@/queries/auth.queries";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignupInput } from "@/models/auth.type";
import { registerSchema } from "shared-schemas";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const Route = createFileRoute("/_public/signup")({
  component: Signup,
});

function Signup() {
  const signupMutation = useSignup();

  const { control, handleSubmit, formState } = useForm<SignupInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = ({ name, email, password }: SignupInput) => {
    signupMutation.mutateAsync({ name, email, password });
  };

  return (
    <div className="h-full flex justify-center items-center">
      <div className="h-full w-full max-w-112.5 py-14 px-7">
        <div>
          <h2 className="mb-4 text-4xl">Singup</h2>
          <p className="mb-4 text-xs">
            Hai già un account?
            <Link
              to={Login.to}
              className="ps-1.5 text-(--color-secondary) hover:underline"
            >
              Accedi
            </Link>
          </p>
        </div>
        <div className="py-4 border-sky-500">
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={control}
              name="name"
              label="Nome completo"
              type="text"
            />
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
            <Button
              type="submit"
              disabled={formState.isSubmitting}
              className="w-full h-10.5 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              {signupMutation.isPending ? <Spinner /> : "Registrati"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
