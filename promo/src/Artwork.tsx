import type { CSSProperties, FC } from 'react'
import { CanvasImage, staticFile } from 'remotion'
import { CINNABAR, INK, SANS, SERIF, SHADOW, move } from './utils'

export const DESKTOP_HEIGHT = 960

type ScreenProps = {
  image: 'violet' | 'jade' | 'web-original'
  zoom?: number
}
/** 以正文窗口的原始尺寸等比缩放。 */
export const Screen: FC<ScreenProps> = (props) => {
  const { image, zoom = 1 } = props
  return (
    <CanvasImage
      src={staticFile(image + '.png')}
      style={{
        position: 'absolute',
        inset: 0,
        width: 1000 * zoom,
        height: DESKTOP_HEIGHT * zoom,
      }}
    />
  )
}
Screen.displayName = 'Screen'

/** Electron 页面截图不含 macOS 原生窗口按钮。坐标与主窗口和实测的 2× 截图一致。 */
export const DesktopWindow: FC<{ image: 'violet' | 'jade'; zoom: number }> = (props) => {
  const { image, zoom } = props
  return (
    <>
      <Screen image={image} zoom={zoom} />
      <div
        style={{
          position: 'absolute',
          left: 18 * zoom,
          top: 24 * zoom,
          display: 'flex',
          gap: 9 * zoom,
        }}>
        {['#ff5f57', '#ffbd2e', '#28c840'].map((color) => (
          <div
            key={color}
            style={{
              width: 14 * zoom,
              height: 14 * zoom,
              borderRadius: '50%',
              background: color,
              boxShadow: 'inset 0 0 0 1px #00000015, inset 0 2px 3px #ffffff36',
            }}
          />
        ))}
      </div>
    </>
  )
}
DesktopWindow.displayName = 'DesktopWindow'

export const THEMES = [
  { image: 'violet', label: '雾紫', color: '#8884ca', wash: '#eeebf7' },
  { image: 'paper', label: '书卷', color: '#aa6a42', wash: '#f3e5d4' },
  { image: 'jade', label: '青瓷', color: '#508875', wash: '#e0eee6' },
]

export const PHONE_RATIO = 886 / 418

/** 主题设置页的透明截图已包含边框和侧键。切换时整页替换，避免同一行出现两种字体。 */
export const Phone: FC<{ width: number; themeIndex?: number }> = (props) => {
  const { width, themeIndex = THEMES.length - 1 } = props
  const scale = width / 418
  const theme = THEMES[themeIndex]
  return (
    <div style={{ position: 'relative', width, height: width * PHONE_RATIO }}>
      <div
        style={{
          position: 'absolute',
          inset: `${2 * scale}px ${4 * scale}px`,
          borderRadius: 52 * scale,
          boxShadow: SHADOW,
        }}
      />
      <CanvasImage
        src={staticFile(`mobile-${theme.image}.png`)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    </div>
  )
}
Phone.displayName = 'Phone'

/** 宋体全角问号的墨迹偏左且偏高。收紧字面，让圆点贴近汉字基线。 */
const QuestionMark: FC = () => (
  <svg
    role="img"
    aria-label="？"
    width="0.58em"
    height="0.92em"
    viewBox="3 0 51 81"
    fill="currentColor"
    style={{ verticalAlign: '-0.19em' }}>
    <path d="M25 53C24 43 26 38 32 31C36 26 38 22 38 17C38 10 34 6 27 6C21 6 16 9 16 13C16 16 20 16 20 20C20 23 18 25 15 25C11 25 9 22 9 18C9 10 17 3 28 3C40 3 48 9 48 18C48 26 43 30 35 36C29 41 28 45 28 53Z" />
    <circle cx="26.5" cy="65" r="5.7" />
  </svg>
)
QuestionMark.displayName = 'QuestionMark'

// 同类镜头共用文字位置，切换文案时保持基线不动。
export const ACTION_TOP = 268
export const ACTION_PANEL_TOP = 468
export const PAGE_TITLE_TOP = 38
export const SIDE_TITLE = { left: 168, top: 320 }
export const LABEL_STYLE = {
  fontFamily: SANS,
  fontSize: 36,
  fontWeight: 500,
  letterSpacing: 2,
  lineHeight: 1.3,
  color: INK,
}

// 收去全角标点外侧的空白，让居中依据可见字面。
const PUNCTUATION: Record<string, CSSProperties> = {
  '，': { marginRight: '-0.34em' },
  '。': { marginRight: '-0.46em' },
  '「': { marginLeft: '-0.32em' },
  '」': { marginRight: '-0.32em' },
}

type TitleProps = { text: string; t?: number; slogan?: boolean }

/** 整句同步淡入，换行和标点始终留在同一基线上。 */
export const Title: FC<TitleProps> = ({ text, t, slogan }) => (
  <div
    style={{
      opacity: t === undefined ? 1 : move(t, 0, 0.38),
      fontFamily: SERIF,
      color: INK,
      fontWeight: 700,
      lineHeight: 1.32,
      fontSize: slogan ? 64 : 82,
      letterSpacing: 2,
      whiteSpace: 'pre',
    }}>
    {text.split(/([，。？「」])/u).map((part, i) =>
      part === '？' ? (
        <QuestionMark key={i} />
      ) : Object.hasOwn(PUNCTUATION, part) ? (
        <span key={i} style={PUNCTUATION[part]}>
          {part}
        </span>
      ) : (
        part
      )
    )}
  </div>
)
Title.displayName = 'Title'

export const Pointer: FC<{ x: number; y: number; t: number }> = (props) => {
  const { x, y, t } = props
  const click = move(t, 0, 0.48)
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: move(t, -1, -0.65) - move(t, 0.32, 0.58),
        pointerEvents: 'none',
      }}>
      {t >= 0 && (
        <div
          style={{
            position: 'absolute',
            width: 140,
            height: 140,
            borderRadius: 80,
            border: '3px solid ' + CINNABAR,
            left: -70,
            top: -70,
            scale: 0.16 + click,
            opacity: 1 - click,
          }}
        />
      )}
      <svg
        width="50"
        height="66"
        viewBox="0 0 50 66"
        style={{
          scale: 1 - 0.18 * (move(t, -0.12, 0.01) - move(t, 0.01, 0.21)),
          filter: 'drop-shadow(0 3px 3px #0004)',
          transformOrigin: 'top left',
        }}>
        <path
          d="M4 4L44 39L27 40L37 59L28 63L18 44L4 57Z"
          fill="#202623"
          stroke="white"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
Pointer.displayName = 'Pointer'
