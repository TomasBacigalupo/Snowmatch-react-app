// ----------------------------------------------------------------------

export default function Button(theme) {
  return {
    MuiButton: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: theme.shape.borderRadius,
          '&:hover': {
            boxShadow: 'none',
          },
        },
        sizeLarge: {
          height: 48,
        },
        // contained — quiet shadows (black primary should not glow)
        containedInherit: {
          color: theme.palette.grey[800],
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: theme.palette.grey[400],
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
            backgroundColor: theme.palette.primary.dark,
          },
        },
        containedSecondary: {
          boxShadow: 'none',
        },
        containedInfo: {
          boxShadow: 'none',
        },
        containedSuccess: {
          boxShadow: 'none',
        },
        containedWarning: {
          boxShadow: 'none',
        },
        containedError: {
          boxShadow: 'none',
        },
        // outlined
        outlinedInherit: {
          border: `1px solid ${theme.palette.divider}`,
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        },
        textInherit: {
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        },
      },
    },
  };
}
