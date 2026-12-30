import type { FC } from 'react'
import { CanvasImage, Interactive, staticFile } from 'remotion'
import {
  ACTION_PANEL_TOP,
  ACTION_TOP,
  DESKTOP_HEIGHT,
  DesktopWindow,
  PAGE_TITLE_TOP,
  Phone,
  Pointer,
  Title,
} from './Artwork'
import { ARTICLE_FOCUS, RIPPLES, RiverIllustration } from './Landscape'
import { INK, JADE, SANS, SERIF, SHADOW, move, useTime } from './utils'

export const SLOGAN = '一条链接，一键排版。'
const [LINK, FORMAT] = SLOGAN.split('，')
const DOWNLOAD_URL = 'https://github.com/openchic/fucha/releases'

const Transfer: FC<{ copyTitle: string; pasteTitle: string }> = (props) => {
  const t = useTime()
  const enter = move(t, 0, 0.34)
  const toolbarHeight = 224
  const toolbarWidth = move(t, 0.93, 1.2, 852, 1280)
  const notice = move(t, 1.09, 1.2)
  const dismiss = move(t, 1.84, 2.06)
  const replace = move(t, 1.9, 2.24)
  const showEditor = replace > 1 - dismiss
  const paste = move(t, 2.55, 2.71)
  // 标题退场后再滚动，让工具栏与标题始终留出间距。
  const panStart = 3.42
  const editorTop = move(t, panStart, 4.18, 230, -430)
  const exit = move(t, 4.17, 5)
  // 在编辑器原图坐标系内取景，最后一帧令正文插图与下一镜头的 SVG 重合。
  const bodyLeft = 603
  const bodyTop = 442
  const riverTop = bodyTop + 951
  const riverWidth = 1156
  const riverHeight = (riverWidth * 280) / 640
  const riverCenterX = bodyLeft + riverWidth * (ARTICLE_FOCUS / 1920)
  const riverCenterY = riverTop + riverHeight / 2
  const finalZoom = 1080 / riverHeight
  const zoom = 0.73 + (finalZoom - 0.73) * exit
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: showEditor ? PAGE_TITLE_TOP : ACTION_TOP,
          width: '100%',
          textAlign: 'center',
          opacity: showEditor ? replace * (1 - move(t, 3.14, panStart)) : 1 - dismiss,
        }}>
        <Title text={showEditor ? props.pasteTitle : props.copyTitle} t={t} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: ACTION_PANEL_TOP,
          left: 960 - toolbarWidth / 2,
          width: toolbarWidth,
          height: toolbarHeight,
          borderRadius: 40,
          background: 'white',
          boxShadow: SHADOW,
          opacity: enter - dismiss,
          translate: `0 ${40 * (1 - enter)}px`,
          overflow: 'hidden',
        }}>
        <CanvasImage
          src={staticFile('toolbar-ready.png')}
          style={{ position: 'absolute', right: 0, top: 32, width: 1280, height: 160 }}
        />
        <CanvasImage
          src={staticFile('toolbar-copied.png')}
          style={{
            position: 'absolute',
            right: 0,
            top: 32,
            width: 1280,
            height: 160,
            opacity: notice,
          }}
        />
      </div>
      {/* 点击时右沿在 1386，光标退出后再展开状态，保持点击落点固定。 */}
      <div style={{ opacity: move(t, 0.16, 0.33) - move(t, 0.82, 0.94) }}>
        <Pointer
          x={1386 - 424 + move(t, 0.19, 0.74, -130, 0)}
          y={ACTION_PANEL_TOP + toolbarHeight / 2 + move(t, 0.19, 0.74, 150, 0)}
          t={t - 0.75}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top:
            (editorTop + 95 * (1 - replace)) * (1 - exit) + (540 - riverCenterY * finalZoom) * exit,
          left: 960 - (1168 + (riverCenterX - 1168) * exit) * zoom,
          width: 2336,
          height: 2132,
          scale: zoom,
          transformOrigin: 'top left',
          overflow: 'hidden',
          borderRadius: 30,
          background: 'white',
          boxShadow: SHADOW,
          opacity: replace,
        }}>
        <CanvasImage
          src={staticFile('wechat-editor.png')}
          style={{ position: 'absolute', inset: 0, width: 2336, height: 2132 }}
        />
        <div
          style={{
            position: 'absolute',
            left: bodyLeft - 8,
            top: 280,
            width: 1172,
            padding: '0 8px',
            boxSizing: 'border-box',
            background: 'white',
            color: '#353535',
            fontSize: 28,
          }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 48, fontWeight: 500, lineHeight: '64px' }}>滕王阁序</div>
            <div style={{ color: '#999' }}>4/64</div>
          </div>
          <div style={{ marginTop: 20, lineHeight: '40px' }}>王勃</div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: bodyLeft - 6,
            top: bodyTop,
            width: 1168,
            height: 1578,
            overflow: 'hidden',
            background: 'white',
            opacity: t >= 2.55 ? 1 : 0,
          }}>
          <CanvasImage
            src={staticFile('wechat-body.png')}
            style={{
              position: 'absolute',
              left: 6,
              top: 10 * (1 - paste),
              width: 1156,
              height: 1578,
              opacity: paste,
            }}
          />
        </div>
        {t < 2.55 && (
          <div
            style={{
              position: 'absolute',
              left: bodyLeft - 4,
              top: bodyTop + 10,
              height: 36,
              width: 3,
              background: INK,
              opacity: move(t, 2.11, 2.24),
            }}
          />
        )}
        {/* 先在正文原位换成矢量图，再随编辑器一同推近，避免飞鸟和太阳重影。 */}
        <div
          style={{
            position: 'absolute',
            left: bodyLeft,
            top: riverTop,
            width: 640,
            height: 280,
            scale: riverWidth / 640,
            transformOrigin: 'top left',
            opacity: move(t, 3.93, 4.13),
          }}>
          <RiverIllustration />
        </div>
      </div>
    </>
  )
}
Transfer.displayName = 'Transfer'

const Signature: FC<{ title: string }> = (props) => {
  const t = useTime()
  const settle = move(t, 0.19, 1.25)
  const logo = move(t, 1.07, 1.44)
  const line = move(t, 0.95, 1.38)
  const download = move(t, 1.4, 1.84)
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 231,
          rotate: `${-32 * settle}deg`,
          opacity: move(t, 0, 0.24) - logo,
        }}>
        {RIPPLES.map(({ x, y, width }, index) => {
          const side = index - 1
          return (
            <div
              key={y}
              style={{
                position: 'absolute',
                left: x * (1 - settle) + side * 35 * settle,
                top: (y - 231) * (1 - settle) + side * 43 * settle,
                translate: '-50% -50%',
                width: width * (1 - settle) + (side === 0 ? 84 : 44) * settle,
                height: 2 * (1 - settle) + (side === 0 ? 26 : 13) * settle,
                borderRadius: 15,
                background: INK,
              }}
            />
          )
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 826,
          top: 97,
          width: 268,
          height: 268,
          opacity: logo,
          scale: 0.86 + 0.14 * logo,
          filter: 'drop-shadow(0 18px 21px #4335211d)',
        }}>
        <CanvasImage src={staticFile('icon.svg')} style={{ width: '100%', height: '100%' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 380,
          width: '100%',
          textAlign: 'center',
          fontSize: 112,
          lineHeight: 1.25,
          fontFamily: SERIF,
          letterSpacing: 10,
          textIndent: 10,
          fontWeight: 700,
          color: INK,
          opacity: line,
        }}>
        浮槎
      </div>
      <div style={{ position: 'absolute', top: 552, width: '100%', textAlign: 'center' }}>
        <Title text={props.title} t={t - 1.16} slogan />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 676,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 22,
          opacity: download,
          color: INK,
          fontFamily: SANS,
          fontSize: 34,
          lineHeight: 1.3,
          fontWeight: 500,
        }}>
        <span
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            fontWeight: 600,
            color: JADE,
          }}>
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round">
            <path d="M18 3v19m-8-8 8 8 8-8 M4 23v5q0 4 4 4h20q4 0 4-4v-5" />
          </svg>
          下载浮槎
        </span>
        <span style={{ width: 2, height: 31, background: '#22383455' }} />
        <span>{DOWNLOAD_URL}</span>
      </div>
    </>
  )
}
Signature.displayName = 'Signature'

const TITLE = { title: { type: 'string', default: '', description: '画面标题' } } as const
export const CopyShot = Interactive.create({
  Component: Transfer,
  layout: 'absolute-fill',
  schema: {
    copyTitle: { ...TITLE.title, description: '复制时的标题' },
    pasteTitle: { ...TITLE.title, description: '公众号编辑器标题' },
  },
})
export const Outro = Interactive.create({
  Component: Signature,
  layout: 'absolute-fill',
  schema: TITLE,
})

export const Poster: FC = () => (
  <>
    <div style={{ position: 'absolute', top: 140, left: 85, color: INK }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          marginLeft: -13,
          fontSize: 48,
          fontFamily: SERIF,
          fontWeight: 700,
          letterSpacing: 5,
        }}>
        <CanvasImage
          src={staticFile('icon.svg')}
          style={{ width: 99, height: 99, filter: 'drop-shadow(0 8px 11px #3428131a)' }}
        />
        浮槎
        <span style={{ width: 2, height: 36, marginRight: 7, background: '#22383455' }} />
        <span
          style={{
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: 3,
            color: '#465c54',
          }}>
          微信公众号排版工具
        </span>
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 102,
          letterSpacing: 2,
          marginTop: 39,
          lineHeight: 1.32,
        }}>
        {LINK}，
        <br />
        <span style={{ color: JADE }}>{FORMAT}</span>
      </div>
    </div>
    <div
      style={{
        position: 'absolute',
        top: 151,
        left: 752,
        width: 790,
        height: DESKTOP_HEIGHT * 0.79,
        boxShadow: SHADOW,
        borderRadius: 16 * 0.79,
        overflow: 'hidden',
        rotate: '-2deg',
      }}>
      <DesktopWindow image="jade" zoom={0.79} />
    </div>
    <div style={{ position: 'absolute', left: 1512, top: 241, rotate: '3deg' }}>
      <Phone width={306} />
    </div>
  </>
)
Poster.displayName = 'Poster'
