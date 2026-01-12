import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { activateSchema } from "shared-schemas";
import { useActivate } from "@/queries/auth.queries";

export const Route = createFileRoute("/_public/activate")({
  validateSearch: activateSchema,
  beforeLoad: ({ search, navigate }) => {
    if (!search.token) {
      throw navigate({ to: "/login" });
    }
  },
  component: Activate,
});

function Activate() {
  const { token } = Route.useSearch();
  const activateMutation = useActivate();

  useEffect(() => {
    if (token) {
      activateMutation.mutate(token);
    }
  }, [token]);

  if (activateMutation.isPending) {
    return <div>Attivazione in corso...</div>;
  }

  if (activateMutation.isError) {
    return <div>Token non valido o scaduto</div>;
  }

  if (activateMutation.isSuccess) {
    return <div>Account attivato con successo</div>;
  }

  return null;
}
