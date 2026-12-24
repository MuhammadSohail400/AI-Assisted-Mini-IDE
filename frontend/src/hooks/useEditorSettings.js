import { useEffect, useState } from 'react'
import { PREFERENCES_STORAGE_KEY } from '../utils/fileHelpers'

const defaults = { fontSize: 14, tabSize: 4, wordWrap: 'off', minimapEnabled: true, lineNumbers: true }

function restorePreferences() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) || '{}')
    return {
      fontSize: [12, 13, 14, 15, 16, 18, 20].includes(parsed.fontSize) ? parsed.fontSize : defaults.fontSize,
      tabSize: [2, 4, 8].includes(parsed.tabSize) ? parsed.tabSize : defaults.tabSize,
      wordWrap: ['off', 'on', 'wordWrapColumn', 'bounded'].includes(parsed.wordWrap) ? parsed.wordWrap : defaults.wordWrap,
      minimapEnabled: typeof parsed.minimapEnabled === 'boolean' ? parsed.minimapEnabled : defaults.minimapEnabled,
      lineNumbers: typeof parsed.lineNumbers === 'boolean' ? parsed.lineNumbers : defaults.lineNumbers,
    }
  } catch (error) {
    console.warn('Could not restore PEGASUS editor settings; using defaults.', error)
    return defaults
  }
}

export default function useEditorSettings() {
  const [settings, setSettings] = useState(restorePreferences)
  useEffect(() => {
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(settings))
    } catch (error) {
      console.error('Could not save PEGASUS editor settings.', error)
    }
  }, [settings])
  return [settings, setSettings]
}
