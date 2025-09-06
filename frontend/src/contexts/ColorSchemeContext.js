import React, { createContext, useContext, useState, useEffect } from 'react';

const ColorSchemeContext = createContext();

export const useColorScheme = () => {
  const context = useContext(ColorSchemeContext);
  if (!context) {
    throw new Error('useColorScheme must be used within a ColorSchemeProvider');
  }
  return context;
};

export const ColorSchemeProvider = ({ children }) => {
  const [colorScheme, setColorScheme] = useState(() => {
    // Check localStorage first
    const savedScheme = localStorage.getItem('colorScheme');
    if (savedScheme) {
      return savedScheme;
    }
    return 'warm'; // Default to warm scheme
  });

  useEffect(() => {
    // Update localStorage when scheme changes
    localStorage.setItem('colorScheme', colorScheme);
    
    // Update CSS custom properties for dynamic theming
    updateCSSVariables(colorScheme);
  }, [colorScheme]);

  const updateCSSVariables = (scheme) => {
    const root = document.documentElement;
    
    // Import the color schemes dynamically
    import('../styles/color-schemes.js').then(({ colorSchemes }) => {
      const selectedScheme = colorSchemes[scheme];
      
      if (selectedScheme) {
        // Update primary colors
        Object.entries(selectedScheme.primary).forEach(([key, value]) => {
          root.style.setProperty(`--color-primary-${key}`, value);
        });
        
        // Update secondary colors
        Object.entries(selectedScheme.secondary).forEach(([key, value]) => {
          root.style.setProperty(`--color-secondary-${key}`, value);
        });
        
        // Update accent colors
        Object.entries(selectedScheme.accent).forEach(([key, value]) => {
          root.style.setProperty(`--color-accent-${key}`, value);
        });
      }
    });
  };

  const changeColorScheme = (newScheme) => {
    setColorScheme(newScheme);
  };

  const value = {
    colorScheme,
    changeColorScheme,
  };

  return (
    <ColorSchemeContext.Provider value={value}>
      {children}
    </ColorSchemeContext.Provider>
  );
};
