import { useEffect } from "react";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Store approvals, payments and reminders moved to the rents.ma admin dashboard
// (admin.rents.ma, super-admins only). Old links to /store/applications go there.

export const ADMIN_COMPANIES_URL = "https://admin.rents.ma/dashboard/companies/";

function StoreApplications() {
  useEffect(() => {
    window.location.replace(ADMIN_COMPANIES_URL);
  }, []);

  return (
    <SoftBox p={3}>
      <SoftTypography variant="button" color="text">
        <a href={ADMIN_COMPANIES_URL}>admin.rents.ma</a>
      </SoftTypography>
    </SoftBox>
  );
}

export default StoreApplications;
