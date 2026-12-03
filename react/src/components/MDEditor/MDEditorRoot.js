
import { styled } from "@mui/material/styles";
import grey from "@mui/material/colors/grey"; // Import the grey color


export default styled("div")(({ theme, ownerState }) => {
  const { palette, borders, typography } = theme;
  const { darkMode, headerLabels } = ownerState;

  // Text-style menu in the portal language (labels passed by MDEditor)
  const headerLabelStyles = {};
  if (headerLabels) {
    const picker = "& .ql-snow .ql-picker.ql-header";
    // Quill sizes this menu for "Normal" (98px): longer labels ran under the arrow
    headerLabelStyles[picker] = { width: "auto", minWidth: "98px" };
    headerLabelStyles[`${picker} .ql-picker-label`] = { paddingRight: "22px" };
    headerLabelStyles[`${picker} .ql-picker-label::before, ${picker} .ql-picker-item::before`] = {
      content: JSON.stringify(headerLabels.normal),
    };
    [3, 4, 5].forEach((level) => {
      headerLabelStyles[
        `${picker} .ql-picker-label[data-value="${level}"]::before, ${picker} .ql-picker-item[data-value="${level}"]::before`
      ] = { content: JSON.stringify(headerLabels[level]) };
    });
  }

  const { borderRadius } = borders;
  const { size } = typography;
  const { text, white, dark } = palette;

  return {
    ...headerLabelStyles,
    "& .ql-toolbar": {
      borderRadius: `${borderRadius.md} ${borderRadius.md} 0 0`,
      border: "1px solid #e7e7e7",

      "& .ql-picker, & .ql-stroke": {
        stroke: `${darkMode ? white.main : dark.main} !important`,
        color: `${darkMode ? white.main : dark.main} !important`,
        
      },
    },

    "& .ql-container": {
      borderRadius: `0 0 ${borderRadius.md} ${borderRadius.md}`,
      border: "1px solid #e7e7e7",
    },

    "& .ql-editor": {
      color: darkMode ? white.main : text.main,

      paddingBottom: "7rem", // Add bottom padding here
      borderRadius: `0 0 ${borderRadius.md} ${borderRadius.md}`,

      paddingTop: "2rem", // Add bottom padding here

      backgroundColor: darkMode ? "#f9f9f9" : "#f9f9f9", // Add light gray background
      "&::placeholder": {
        color: darkMode ? grey[500] : grey[600], // Placeholder text color
        fontStyle: "italic", // Optional: make placeholder italic
      },

      "& p": {
        fontSize: size.md,
        color: darkMode ? white.main : text.main,
      },

      "& ul li": {
        color: darkMode ? white.main : text.main,
      },
    },
  };
});
