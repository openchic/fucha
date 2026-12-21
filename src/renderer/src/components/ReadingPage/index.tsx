import { useCallback, type FC, type ReactNode, type RefObject } from 'react'
import { PREVIEW_PAGE_WIDTH } from '../../theme/apply'
import './index.css'

type ReadingPageProps = {
  children: ReactNode
  variables?: Record<string, string>
  viewportRef?: RefObject<HTMLDivElement | null>
}

/** 桌面正文和骨架共用的滚动阅读页，外围继承应用外观。 */
export const ReadingPage: FC<ReadingPageProps> = (props) => {
  const { children, variables, viewportRef } = props
  const connectViewport = useCallback(
    (viewport: HTMLDivElement | null) => {
      if (viewportRef) viewportRef.current = viewport
      if (!viewport) return

      const trackScrolling = (event: Event) =>
        viewport.toggleAttribute('data-scrolling', event.type === 'scroll')
      viewport.addEventListener('scroll', trackScrolling)
      viewport.addEventListener('scrollend', trackScrolling)
      return () => {
        viewport.removeEventListener('scroll', trackScrolling)
        viewport.removeEventListener('scrollend', trackScrolling)
        if (viewportRef?.current === viewport) viewportRef.current = null
      }
    },
    [viewportRef]
  )

  return (
    <div className="flex min-h-0 flex-1 justify-center bg-surface px-[clamp(1rem,4vw_-_1.5rem,1.5rem)] py-4">
      <div
        style={{ ...variables, maxWidth: PREVIEW_PAGE_WIDTH }}
        className="w-full min-w-0 overflow-hidden rounded-xl bg-white [--preview-content-width:856px] [--preview-article-width:100%] [box-shadow:var(--shadow-reading-page)]">
        <div data-appearance="light" className="reading-page-viewport flex h-full flex-col py-2">
          <div
            ref={connectViewport}
            className="reading-viewport flex min-h-0 flex-1 items-start overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

ReadingPage.displayName = 'ReadingPage'
