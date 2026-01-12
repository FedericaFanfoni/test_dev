import { useInterceptor } from "./useInterceptor";

export const InterceptorProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  useInterceptor();
  return <>{children}</>;
};
