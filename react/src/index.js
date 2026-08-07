import React from "react";
import ReactDOM from "react-dom"; // Default import works best for polyfilling
import { createRoot } from "react-dom/client"; 
import { BrowserRouter } from "react-router-dom";
import { createMongoAbility } from "@casl/ability";

import ScrollToTop from "components/scrolltop";
import App from "App";
import { I18nProvider } from 'locales/i18n-provider'; 

// Soft UI Context Providers
import { SoftUIControllerProvider, AuthContextProvider } from "context";
import { AbilityContext } from "Can";

// Safe polyfill using Object.defineProperty to bypass ES Module immutability
if (typeof ReactDOM.findDOMNode !== "function") {
  Object.defineProperty(ReactDOM, "findDOMNode", {
    value: function (componentOrElement) {
      if (!componentOrElement) return null;
      if (componentOrElement instanceof HTMLElement) return componentOrElement;
      if (componentOrElement.current instanceof HTMLElement) return componentOrElement.current;
      return null;
    },
    writable: true,
    configurable: true,
  });
}

const rootElement = document.getElementById("root");

// SUCCESS: Fixed instantiation bug. createMongoAbility is a factory function, not a constructor.
const ability = createMongoAbility();

const root = createRoot(rootElement);

root.render(
  <AbilityContext.Provider value={ability}>
    <I18nProvider>
      <BrowserRouter>
        <AuthContextProvider>
          <SoftUIControllerProvider>
            <ScrollToTop />
            <App ability={ability} />
          </SoftUIControllerProvider>
        </AuthContextProvider>
      </BrowserRouter>
    </I18nProvider>
  </AbilityContext.Provider>
);