import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function PublicRoutes() {
  const { isAuthenticated } = useAuth();
  console.log(isAuthenticated)

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default PublicRoutes;