/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";

// Quick search in the top bar: find a booking or customer by name, phone, email or booking
// number, then jump to it. Press "/" to open it. Only this small button is in the first
// download; the dialog (and its data) load the first time it is opened.
const QuickSearchDialog = lazy(() => import("examples/Navbars/DashboardNavbar/QuickSearchDialog"));

export default function QuickSearch({ iconSx }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  // "/" opens the search (not while typing in a field)
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (e.key === "/" && !["input", "textarea", "select"].includes(tag) && !e.target?.isContentEditable) {
        e.preventDefault();
        setUsed(true);
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Plain title instead of MUI Tooltip: keeps Popper out of the first download */}
      <IconButton
          title={`${t("Search")} ( / )`}
          size="small"
          color="inherit"
          sx={iconSx}
          onClick={() => {
            setUsed(true);
            setOpen(true);
          }}
          aria-label={t("Search")}
        >
          <Icon>search</Icon>
        </IconButton>
      {used && (
        <Suspense fallback={null}>
          <QuickSearchDialog open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
