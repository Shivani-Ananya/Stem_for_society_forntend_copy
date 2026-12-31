import RouteErrorBoundary from "../components/error/RouteErrorBoundary";
import { Outlet } from "react-router-dom";

/**
 * The paid Individual service and the Basics/Premium institution plans are
 * retired. Institution enquiries now live under Institutions; Applications is
 * Campus Ambassador only, so the page draws its own heading and there is no
 * tab strip with a single tab in it.
 */
export default function AdminApplicationsLayout() {
  return (
    <RouteErrorBoundary>
      <Outlet />
    </RouteErrorBoundary>
  );
}
