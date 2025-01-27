// components/TextDirectionHandler.jsx
import { useEffect, useContext } from "react";
import {  useTextDirection } from "context/useTextDirection";

const TextDirectionHandler = () => {
    const { state: textDirectionState, dispatch: textDirectionDispatch } = useTextDirection(); // Use the new context
    const { textDirection } = textDirectionState; // Get textDirection from the new context
  

    useEffect(() => {
        document.documentElement.setAttribute("dir", textDirection); // Set on <html>
      }, [textDirection]);

  return null; // This component doesn't render anything
};

export default TextDirectionHandler;
