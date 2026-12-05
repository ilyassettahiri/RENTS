import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { Iconify } from "components/iconify";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const brand = `${imagePath}/logo-ct.png`;

export { brand };

// Login, register, password and become-seller pages. Redesigned 2026-12-01: the form beside a
// dark panel that says why companies list on RENTS.ma (desktop); on phones only the form.
const COVER = "https://cdn.rents.ma/front/categoriescover/cars.jpg";

function PageLayout() {
  const { t, i18n } = useTranslation();
  const fr = i18n?.language?.startsWith("fr");
  const points = [
    { icon: "solar:users-group-rounded-bold", label: t("Bookings from international travellers") },
    { icon: "solar:tag-price-bold", label: t("No commission on your bookings") },
    { icon: "solar:hand-money-bold", label: t("Customers pay you directly, at pickup or on site") },
    { icon: "solar:verified-check-bold", label: t("Your store page with the Verified company badge") },
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 5fr) minmax(0, 7fr)" },
        backgroundColor: "#f8f9fb",
      }}
    >
      {/* Why list on RENTS.ma (desktop) */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "flex-end",
          px: { md: 5, lg: 8 },
          py: 8,
          color: "#fff",
          backgroundColor: "#0b0d10",
          backgroundImage: `linear-gradient(to bottom, rgba(11,13,16,0.35) 0%, rgba(11,13,16,0.94) 62%), url(${COVER})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Box sx={{ maxWidth: 460 }}>
          <Typography component="p" sx={{ color: "#fff", fontWeight: 800, fontSize: { md: 30, lg: 36 }, lineHeight: 1.2, mb: 1.5 }}>
            {t("Grow your business with RENTS.ma")}
          </Typography>
          <Typography sx={{ color: "#aab2bd", lineHeight: 1.7, mb: 4, fontSize: 15 }}>
            {t("The marketplace for registered companies in Morocco: rentals, activities and tours.")}
          </Typography>
          <Stack spacing={1.75}>
            {points.map((p) => (
              <Stack key={p.label} direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4da3ff",
                    backgroundColor: "rgba(77,163,255,0.14)",
                  }}
                >
                  <Iconify icon={p.icon} width={18} />
                </Box>
                <Typography sx={{ color: "#e3e7ec", fontWeight: 600, fontSize: 14, lineHeight: 1.45 }}>{p.label}</Typography>
              </Stack>
            ))}
          </Stack>
          <Typography
            component="a"
            href={fr ? "https://rents.ma/fr/partners" : "https://rents.ma/partners"}
            sx={{ display: "inline-block", mt: 5, color: "#fff", fontWeight: 600, fontSize: 14, textDecoration: "underline", textUnderlineOffset: "3px" }}
          >
            {t("How it works")} →
          </Typography>
        </Box>
      </Box>

      {/* Form */}
      <Box sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Box
          component="a"
          href={fr ? "https://rents.ma/fr" : "https://rents.ma"}
          // Logo: opens the public site (it linked to "/home", which isn't a page)
          sx={{ pt: { xs: 4, md: 5 }, pb: 1, display: "flex", justifyContent: "center" }}
        >
          <Box component="img" src={brand} alt="Rents logo" width="7rem" />
        </Box>
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          sx={{
            flexGrow: 1,
            pb: 4,
            // phones: form right under the logo (centred, it left a large empty gap above)
            alignItems: { xs: "flex-start", md: "center" },
            // The pages size their form as a share of the whole screen; in this narrower column
            // that made them too thin on desktop: full column width, at most 560px.
            "& > .MuiGrid-item, & > .MuiGrid-container > .MuiGrid-item": {
              flexBasis: { md: "100%" },
              maxWidth: { md: 560 },
              width: { md: "100%" },
            },
          }}
        >
          <Outlet />
        </Grid>
      </Box>
    </Box>
  );
}

export default PageLayout;
