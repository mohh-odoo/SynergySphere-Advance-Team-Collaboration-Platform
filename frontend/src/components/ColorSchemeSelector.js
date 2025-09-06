import React, { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useColorScheme } from '../contexts/ColorSchemeContext';

const ColorSchemeSelector = ({ className = '' }) => {
  const { isDark } = useTheme();
  const { colorScheme, changeColorScheme } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);

  const schemes = [
    { id: 'warm', name: 'Warm & Cozy', colors: ['#f97316', '#eab308', '#22c55e'] },
    { id: 'cool', name: 'Cool & Professional', colors: ['#14b8a6', '#0ea5e9', '#64748b'] },
    { id: 'vibrant', name: 'Vibrant & Modern', colors: ['#ec4899', '#a855f7', '#22c55e'] },
    { id: 'minimal', name: 'Minimal & Clean', colors: ['#64748b', '#71717a', '#22c55e'] },
    { id: 'sunset', name: 'Sunset & Warm', colors: ['#ef4444', '#f97316', '#ec4899'] },
  ];

  const handleSchemeChange = (schemeId) => {
    changeColorScheme(schemeId);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
          isDark 
            ? 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600' 
            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
        }`}
        title="Change color scheme"
      >
        <Palette className="w-5 h-5" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className={`absolute right-0 top-full mt-2 w-64 rounded-lg shadow-lg border z-20 ${
            isDark 
              ? 'bg-neutral-800 border-neutral-700' 
              : 'bg-white border-neutral-200'
          }`}>
            <div className="p-3">
              <h3 className={`text-sm font-medium mb-3 ${
                isDark ? 'text-neutral-200' : 'text-neutral-900'
              }`}>
                Choose Color Scheme
              </h3>
              
              <div className="space-y-2">
                {schemes.map((scheme) => (
                  <button
                    key={scheme.id}
                    onClick={() => handleSchemeChange(scheme.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                      colorScheme === scheme.id
                        ? isDark
                          ? 'bg-neutral-700 border border-neutral-600'
                          : 'bg-neutral-100 border border-neutral-300'
                        : isDark
                          ? 'hover:bg-neutral-700'
                          : 'hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        {scheme.colors.map((color, index) => (
                          <div
                            key={index}
                            className="w-4 h-4 rounded-full border border-white shadow-sm"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className={`text-sm font-medium ${
                        isDark ? 'text-neutral-200' : 'text-neutral-900'
                      }`}>
                        {scheme.name}
                      </span>
                    </div>
                    
                    {colorScheme === scheme.id && (
                      <Check className={`w-4 h-4 ${
                        isDark ? 'text-neutral-300' : 'text-neutral-600'
                      }`} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ColorSchemeSelector;
