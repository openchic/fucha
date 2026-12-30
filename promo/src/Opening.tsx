import type { FC } from 'react'
import { CanvasImage, Interactive, staticFile } from 'remotion'
import { ACTION_PANEL_TOP, ACTION_TOP, Pointer, Title } from './Artwork'
import { INK, SERIF, SHADOW, move, useTime } from './utils'

// 相对输入镜头的时点，供画面与点击音效共用。
export const LINK_PASTE = 0.55
export const GENERATE_CLICK = 2.25
const FIELD_CENTER = ACTION_PANEL_TOP + 62

// 输入框截自同一窗口。仅切换应用的实际状态，点击时按钮中心保持不动。
const LinkField: FC<{ t: number; zoom: number; hover?: boolean }> = ({ t, zoom, hover }) => {
  const enter = move(t, -0.87, -0.13)
  const exit = move(t, 2.8, 3.2)
  const pressed = t >= GENERATE_CLICK && t < GENERATE_CLICK + 0.13
  const state = t < LINK_PASTE ? 'empty' : pressed ? 'pressed' : hover ? 'hover' : 'filled'
  const caret = t >= -0.12 && t < LINK_PASTE
  return (
    <div
      style={{
        position: 'absolute',
        top: FIELD_CENTER - 28 * zoom,
        left: 960 - 338 * zoom,
        width: 676 * zoom,
        height: 56 * zoom,
        borderRadius: 90,
        overflow: 'hidden',
        boxShadow: SHADOW,
        opacity: enter * (1 - exit),
        translate: `0 ${54 * (1 - enter) - 42 * exit}px`,
        scale: 0.95 + 0.05 * enter,
      }}>
      <CanvasImage
        src={staticFile(`entry-${state}.png`)}
        style={{ width: '100%', height: '100%' }}
      />
      {caret && (
        <div
          style={{
            position: 'absolute',
            left: 46 * zoom,
            top: 19 * zoom,
            width: zoom,
            height: 18 * zoom,
            background: INK,
            opacity: move(t, -0.12, 0.03),
          }}
        />
      )}
    </div>
  )
}
LinkField.displayName = 'LinkField'

const Lead: FC<{ title: string }> = (props) => {
  const t = useTime()
  const exit = move(t, 2.55, 3)
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: ACTION_TOP,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: 1 - exit,
        }}>
        <div
          style={{
            position: 'absolute',
            top: -144,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontFamily: SERIF,
            fontSize: 48,
            fontWeight: 700,
            letterSpacing: 5,
            color: INK,
          }}>
          <CanvasImage
            src={staticFile('icon.svg')}
            style={{ width: 92, height: 92, filter: 'drop-shadow(0 8px 12px #34281320)' }}
          />
          浮槎
        </div>
        <Title text={props.title} />
      </div>
      <LinkField t={t - 3} zoom={2.04} />
    </>
  )
}
Lead.displayName = 'Lead'

const Input: FC<{ title: string; generateTitle: string }> = (props) => {
  const t = useTime()
  const zoom = 2.04 + 0.16 * move(t, 0.63, 1.83)
  const pointer = move(t, 1.16, 2.15)
  const generate = t >= 1.36
  const opacity = generate
    ? move(t, 1.36, 1.63) * (1 - move(t, 2.62, 2.98))
    : 1 - move(t, 1.14, 1.36)
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: ACTION_TOP,
          width: '100%',
          textAlign: 'center',
          opacity,
        }}>
        <Title text={generate ? props.generateTitle : props.title} t={t} />
      </div>
      <LinkField t={t} zoom={zoom} hover={216 * (1 - pointer) < 21 * zoom} />
      <Pointer
        x={960 + zoom * 270 - 300 * (1 - pointer)}
        y={FIELD_CENTER + 216 * (1 - pointer)}
        t={t - GENERATE_CLICK}
      />
    </>
  )
}
Input.displayName = 'Input'

const TITLE = { title: { type: 'string', default: '', description: '画面标题' } } as const
export const Opening = Interactive.create({
  Component: Lead,
  layout: 'absolute-fill',
  schema: TITLE,
})
export const Paste = Interactive.create({
  Component: Input,
  layout: 'absolute-fill',
  schema: {
    ...TITLE,
    generateTitle: { ...TITLE.title, description: '生成预览时的标题' },
  },
})
