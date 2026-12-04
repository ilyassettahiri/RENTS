import i18n from "i18next";
import { toast } from "components/snackbar";

// After a form refuses to save, bring its first error into view (2026-12-03). The error messages
// were shown next to the fields, but on a phone the Save button is far below them, so the seller
// tapped it and nothing seemed to happen. Same behaviour as the listing form.
//
// Call it after the errors are set; it waits for them to be drawn. Returns nothing.
const ERROR_COLOR = "rgb(234, 6, 6)"; // theme error colour (#ea0606) of the field error messages

export default function showFirstError(formOrInside, { message = "Please fix the highlighted field." } = {}) {
  // Some Save buttons call the handler from their onClick: the event target is then the button.
  const form = formOrInside?.closest?.("form") || formOrInside;
  setTimeout(() => {
    if (!form || !form.isConnected) return; // saved: we left the page
    const invalidInput = form.querySelector('[aria-invalid="true"]');
    const errorText = [...form.querySelectorAll("span, p, div")].find(
      (el) =>
        el.childElementCount === 0 &&
        el.textContent.trim() &&
        // a summary message above the form (marked data-form-message) is not a field error
        !el.closest("[data-form-message]") &&
        getComputedStyle(el).color === ERROR_COLOR
    );
    // Whichever comes first on the page.
    const target =
      invalidInput && errorText
        ? invalidInput.compareDocumentPosition(errorText) & Node.DOCUMENT_POSITION_FOLLOWING
          ? invalidInput
          : errorText
        : invalidInput || errorText;
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    // The field of that message: the nearest box (at most 3 levels up) holding exactly one field.
    // Nothing is focused when unsure (a choice list, a text editor...): scrolling is enough.
    let field = target.matches("input, textarea, select") ? target : null;
    for (let el = target.parentElement, i = 0; !field && el && el !== form && i < 3; el = el.parentElement, i += 1) {
      const inputs = el.querySelectorAll("input:not([type=hidden]):not([type=file]), textarea, select");
      if (inputs.length === 1) field = inputs[0];
      if (inputs.length > 1) break;
    }
    if (field) field.focus({ preventScroll: true });
    if (message) toast.error(i18n.t(message));
  }, 60);
}
