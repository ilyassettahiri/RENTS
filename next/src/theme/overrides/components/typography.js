// ----------------------------------------------------------------------

export function typography(theme) {
  return {
    MuiTypography: {
      // MUI renders subtitle1/subtitle2 as <h6>. They are used for bold text everywhere (store
      // names, "New", "Yes"/"No", addresses), so pages had a dozen fake headings for screen
      // readers and search engines. Real headings set component="h2" etc. explicitly.
      defaultProps: {
        variantMapping: { subtitle1: 'p', subtitle2: 'p' },
      },
      styleOverrides: {
        paragraph: {
          marginBottom: theme.spacing(2),
        },
        gutterBottom: {
          marginBottom: theme.spacing(1),
        },
      },
    },
  };
}
