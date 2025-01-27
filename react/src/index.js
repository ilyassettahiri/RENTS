

import React from "react";
import { createRoot } from "react-dom/client"; 

import { BrowserRouter } from "react-router-dom";
import { createMongoAbility } from "@casl/ability";

import ScrollToTop from "components/scrolltop";

import TextDirectionHandler from "components/TextDirectionHandler"; 


import App from "App";
import { I18nProvider } from 'locales/i18n-provider'; 
// Soft UI Context Provider
import { SoftUIControllerProvider, AuthContextProvider } from "context";
import { AbilityContext } from "Can";

const rootElement = document.getElementById("root");
const ability = new createMongoAbility();
import { TextDirectionProvider } from "context/useTextDirection";

const root = createRoot(rootElement);

root.render(

  <AbilityContext.Provider value={ability}>

    <I18nProvider>
      <BrowserRouter>
        <AuthContextProvider>
          <SoftUIControllerProvider>
            
            <TextDirectionProvider> 
              <TextDirectionHandler />
              <ScrollToTop />
              <App ability={ability} />
            </TextDirectionProvider>

          </SoftUIControllerProvider>
        </AuthContextProvider>

      </BrowserRouter>
    </I18nProvider>
  </AbilityContext.Provider>


);
