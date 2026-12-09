import { createContext, useEffect, useState } from 'react'

// ThemeContext sharesthe selected theme across the app.
export const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  // Load the saved theme or use light mode bydefault.
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('newmn317.theme.v1') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  // Applydark mode and save the theme for the nex visit.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('newmn317.theme.v1', theme)
    } catch {
      console.warn('Theme could not be saved.')
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
