// src/styles/theme.ts
export const theme = {
    colors: {
      primary: '#1a3c61', // Used in Landing Page buttons
      primaryHover: '#2a5d8f',
      background: '#f0f4f8', // Landing Page background
      text: '#333', // Default text color
      muted: '#666', // For loading text
    },
    typography: {
      title: {
        fontSize: '2rem',
        fontSizeLarge: '2.5rem',
        fontWeight: 700,
      },
      body: {
        fontSize: '1rem',
        fontSizeLarge: '1.2rem',
        lineHeight: 1.6,
      },
    },
    spacing: {
      small: '10px',
      medium: '20px',
      large: '40px',
    },
    breakpoints: {
      tablet: '768px',
      desktop: '1024px',
    },
  };
  
  export type ThemeType = typeof theme;