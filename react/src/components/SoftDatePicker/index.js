/* eslint-disable react/prop-types */


import { useRef, useEffect } from "react";
// 1. Import flatpickr directly
import Flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";

// 2. Import your custom input component
import SoftInput from "components/SoftInput";

function SoftDatePicker({ input = {}, ...rest }) {
  const inputRef = useRef(null);

  useEffect(() => {
    // 3. Create a new flatpickr instance on the referenced DOM element
    const fpInstance = Flatpickr(inputRef.current, {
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
