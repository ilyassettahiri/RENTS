/* eslint-disable react/prop-types */


import { useRef, useEffect } from "react";
// 1. Import flatpickr directly
import Flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";

// 2. Import your custom input component
import SoftInput from "components/SoftInput";
import { French } from "flatpickr/dist/l10n/fr";
import i18n from "i18next";

function SoftDatePicker({ input = {}, ...rest }) {
  const inputRef = useRef(null);

  useEffect(() => {
    // 3. Create a new flatpickr instance on the referenced DOM element
    // Month and weekday names in the portal language, weeks from Monday (they were English, from Sunday)
    const fpInstance = Flatpickr(inputRef.current, {
      // Screen readers: "30 novembre 2026" (flatpickr's default order gave "novembre 30, 2026")
      ...(String(i18n.language || "").startsWith("fr")
        ? { locale: French, ariaDateFormat: "j F Y" }
        : { locale: { firstDayOfWeek: 1 } }),
      ...rest,
    });

    // 4. Clean up the instance on component unmount
    return () => {
      fpInstance.destroy();
    };
  }, [rest]);

  // 5. Use your SoftInput, passing it a ref so Flatpickr can attach
  return <SoftInput {...input} inputRef={inputRef} />;
}

export default SoftDatePicker;
