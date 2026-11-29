import { useCallback, useRef, type ReactNode } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'

/** English dictionary lookup has been removed in the Qoder edition; no-op stub. */
export function useMindMapEnglishMode() {
  const readingContentRef = useRef<HTMLDivElement | null>(null)
  const handleToggleEnglishMode = useCallback(() => {}, [])
  const handleEnglishWordClick = useCallback((_word: string, _event: ReactMouseEvent<HTMLElement>) => {}, [])

  return {
    englishModeActive: false,
    handleToggleEnglishMode,
    handleEnglishWordClick,
    readingContentRef,
    handleReadingContentPointerDown: undefined as
      | ((event: React.PointerEvent<HTMLElement>) => void)
      | undefined,
    englishChrome: null as ReactNode,
    aiRunConfigDialog: null as ReactNode,
  }
}
