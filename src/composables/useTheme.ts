import { ref, watchEffect, type Ref } from 'vue'
import type { Theme } from '@/types/editor'

export const THEME_STORAGE_KEY = 'markdown-editor:theme'

function initialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)

    if (stored === 'light' || stored === 'dark') {
      return stored
    }
  } catch {
    // Storage can be blocked; fall back to the system preference.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme(): { theme: Ref<Theme>; toggleTheme: () => void } {
  const theme = ref<Theme>(initialTheme())

  watchEffect(() => {
    document.documentElement.classList.toggle('dark', theme.value === 'dark')
  })

  // Only an explicit choice is stored, so the system preference applies until then.
  function toggleTheme(): void {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.value)
    } catch {
      // The theme still applies for this visit.
    }
  }

  return { theme, toggleTheme }
}
