import { useTranslation } from "react-i18next";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Language switch under the sign-in and sign-up forms. The dashboard has one in its top bar, but
// these pages had none: a company opening the link directly, on a phone set to English, could not
// get the forms in French (the choice is kept for the dashboard, see locales/i18n-provider).
const LANGS = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
];

function LangSwitch() {
  const { i18n } = useTranslation();
  const current = String(i18n.language || "en").slice(0, 2);

  return (
    <SoftBox mt={1.5} display="flex" justifyContent="center" alignItems="center" gap={1}>
      {LANGS.map((lang, index) => (
        <SoftBox key={lang.code} display="flex" alignItems="center" gap={1}>
          {index > 0 && (
            <SoftTypography variant="caption" color="text" aria-hidden="true">
              ·
            </SoftTypography>
          )}
          <SoftTypography
            component="button"
            type="button"
            lang={lang.code}
            variant="caption"
            color={current === lang.code ? "info" : "text"}
            fontWeight={current === lang.code ? "bold" : "regular"}
            aria-pressed={current === lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            sx={{ background: "none", border: 0, p: 0.5, cursor: "pointer", fontFamily: "inherit" }}
          >
            {lang.label}
          </SoftTypography>
        </SoftBox>
      ))}
    </SoftBox>
  );
}

export default LangSwitch;
