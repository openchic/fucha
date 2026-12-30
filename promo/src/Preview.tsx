import type { FC } from 'react'
import { Interactive } from 'remotion'
import {
  DESKTOP_HEIGHT,
  DesktopWindow,
  Phone,
  PHONE_RATIO,
  Screen,
  LABEL_STYLE,
  PAGE_TITLE_TOP,
  SIDE_TITLE,
  THEMES,
  Title,
} from './Artwork'
import { SHADOW, move, useTime } from './utils'

const DETAIL_WIDTH = 836
const DETAIL_LEFT = 772
const DETAIL_TOP = 164

// 两页共用左右边距，标签跟随各自窗口的中心线。
const PAGE_WIDTH = 780
const PAGE_TOP = 260
const PAGE_LEFT = 108
const PAGE_RIGHT = 1920 - PAGE_LEFT - PAGE_WIDTH
// 并排预览共用同一条上边线，按桌面窗口高度换算手机宽度。
const PREVIEW_TOP = 208
const DESKTOP_WIDTH = 840
const PHONE_WIDTH = (DESKTOP_HEIGHT * DESKTOP_WIDTH) / 1000 / PHONE_RATIO
const DESKTOP_LEFT = (1920 - DESKTOP_WIDTH - 144 - PHONE_WIDTH) / 2
const PHONE_LEFT = 1920 - DESKTOP_LEFT - PHONE_WIDTH
const PREVIEW_START = 2.53

const Article: FC<{ title: string; previewTitle: string }> = (props) => {
  const t = useTime()
  const before = move(t, 0, 0.47)
  const after = move(t, 0.2, 0.74)
  const change = move(t, PREVIEW_START, 3.28)
  const next = move(t, 4.24, 5)
  const zoom = (PAGE_WIDTH + (DESKTOP_WIDTH - PAGE_WIDTH) * change) / 1000
  const labels = 1 - move(t, 2.26, PREVIEW_START)
  const preview = t >= PREVIEW_START
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: PAGE_TITLE_TOP,
          width: '100%',
          textAlign: 'center',
          opacity: preview ? 1 - move(t, 4.18, 4.47) : labels,
        }}>
        <Title
          text={preview ? props.previewTitle : props.title}
          t={preview ? t - PREVIEW_START : t}
        />
      </div>
      {['网页原文', '浮槎排版'].map((label, i) => (
        <div
          key={label}
          style={{
            position: 'absolute',
            top: 176,
            left: i === 0 ? PAGE_LEFT : PAGE_RIGHT,
            width: PAGE_WIDTH,
            textAlign: 'center',
            ...LABEL_STYLE,
            opacity: (i === 0 ? before : after) * labels,
          }}>
          {label}
        </div>
      ))}
      <div
        style={{
          position: 'absolute',
          top: PAGE_TOP + (1 - before) * 40,
          left: PAGE_LEFT - (PAGE_RIGHT - DESKTOP_LEFT + 100) * change,
          width: PAGE_WIDTH,
          height: (DESKTOP_HEIGHT * PAGE_WIDTH) / 1000,
          overflow: 'hidden',
          borderRadius: 16,
          boxShadow: SHADOW,
          opacity: before * (1 - change),
        }}>
        <Screen image="web-original" zoom={PAGE_WIDTH / 1000} />
      </div>
      {/* 保留同一扇浮槎窗口，移到左侧后与手机并排。 */}
      <div
        style={{
          position: 'absolute',
          left: PAGE_RIGHT - (PAGE_RIGHT - DESKTOP_LEFT) * change - 320 * next,
          top: PAGE_TOP + (1 - after) * 40 - (PAGE_TOP - PREVIEW_TOP) * change,
          width: 1000 * zoom,
          height: DESKTOP_HEIGHT * zoom,
          overflow: 'hidden',
          borderRadius: 16 * zoom,
          boxShadow: SHADOW,
          opacity: after * (1 - move(t, 4.2, 4.65)),
        }}>
        <DesktopWindow image="violet" zoom={zoom} />
      </div>
      {change > 0 && (
        <Device
          left={PHONE_LEFT + 720 * (1 - change) + (DETAIL_LEFT - PHONE_LEFT) * next}
          top={PREVIEW_TOP + (DETAIL_TOP - PREVIEW_TOP) * next}
          width={PHONE_WIDTH + (DETAIL_WIDTH - PHONE_WIDTH) * next}
          opacity={change}
          themeIndex={0}
        />
      )}
    </>
  )
}
Article.displayName = 'Article'

type DeviceProps = {
  left: number
  top: number
  width: number
  opacity: number
  themeIndex: number
}

const Device: FC<DeviceProps> = (props) => {
  const { left, top, width, opacity, themeIndex } = props
  return (
    <div style={{ position: 'absolute', left, top, opacity }}>
      <Phone width={width} themeIndex={themeIndex} />
    </div>
  )
}
Device.displayName = 'Device'

const Styles: FC<{ title: string }> = (props) => {
  const t = useTime()
  const themeIndex = t < 2 ? 0 : t < 4 ? 1 : 2
  const shift = move(t, 1.84, 2.18) + move(t, 3.84, 4.18)
  const release = move(t, 5.45, 6)
  return (
    <>
      {THEMES.map(({ wash }, i) => (
        <div
          key={wash}
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(130deg,${wash}, transparent 70%)`,
            opacity: Math.max(0, 1 - Math.abs(i - shift)) * move(t, 0, 0.6) * (1 - release),
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          ...SIDE_TITLE,
          opacity: 1 - release,
        }}>
        <Title text={props.title} t={t} />
        <div
          style={{
            ...LABEL_STYLE,
            marginTop: 54,
            display: 'flex',
            gap: 54,
            opacity: move(t, 0.2, 0.6),
          }}>
          {THEMES.map(({ label, color }, i) => {
            const selected = Math.max(0, 1 - Math.abs(i - shift))
            return (
              <div
                key={label}
                style={{
                  opacity: themeIndex === i ? 1 : 0.62,
                }}>
                {label}
                <div
                  style={{
                    height: 5,
                    marginTop: 14,
                    background: color,
                    borderRadius: 5,
                    opacity: selected,
                    scale: `${0.5 + selected * 0.5} 1`,
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
      <Device
        left={DETAIL_LEFT}
        top={DETAIL_TOP}
        width={DETAIL_WIDTH}
        opacity={1}
        themeIndex={themeIndex}
      />
    </>
  )
}
Styles.displayName = 'Styles'

const Handset: FC<{ title: string }> = (props) => {
  const t = useTime()
  const fold = move(t, 0, 1.08)
  const leave = move(t, 3.82, 4.2)
  const drift = move(t, 1.08, 3.5, 0, 14)
  const width = DETAIL_WIDTH * (1 - fold) + 407 * fold + drift
  return (
    <>
      <div
        style={{
          position: 'absolute',
          ...SIDE_TITLE,
          opacity: 1 - move(t, 3.69, 4.02),
        }}>
        <Title text={props.title} t={t - 0.26} />
      </div>
      <Device
        left={DETAIL_LEFT * (1 - fold) + (1345 - 407 / 2) * fold - drift / 2 + 110 * leave}
        top={DETAIL_TOP * (1 - fold) + 540 * fold - ((407 * fold + drift) * PHONE_RATIO) / 2}
        width={width}
        opacity={1 - leave}
        themeIndex={2}
      />
    </>
  )
}
Handset.displayName = 'Handset'

const TITLE = { title: { type: 'string', default: '', description: '画面标题' } } as const
export const Reading = Interactive.create({
  Component: Article,
  layout: 'absolute-fill',
  schema: {
    ...TITLE,
    previewTitle: { type: 'string', default: '', description: '桌面与手机并排时的标题' },
  },
})
export const Themes = Interactive.create({
  Component: Styles,
  layout: 'absolute-fill',
  schema: TITLE,
})
export const Mobile = Interactive.create({
  Component: Handset,
  layout: 'absolute-fill',
  schema: TITLE,
})
