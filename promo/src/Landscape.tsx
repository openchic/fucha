import type { FC } from 'react'
import { AbsoluteFill, random } from 'remotion'
import { move, useTime } from './utils'

// Uneven ridges, then a narrower water reflection, in the same palette as the article.
function ridge(seed: number, peaks: number[]) {
  const line = Array.from({ length: 401 }, (_, i) => {
    const phase = (i / 400) * (peaks.length - 1)
    const k = Math.min(peaks.length - 2, Math.floor(phase))
    const y = peaks[k] + (peaks[k + 1] - peaks[k]) * (phase - k)
    return [
      i * 6 - 240,
      Math.round(
        (y + 6 * Math.sin(i * 0.32 + seed) + 4 * Math.sin(i * 0.8) + random(i + seed) * 6) * 10
      ) / 10,
    ].join(',')
  })
  return 'M-240,880 L' + line.join(' ') + ' V880 Z'
}
const RIDGES = [
  ridge(
    12,
    [
      583, 479, 554, 592, 540, 621, 694, 677, 721, 736, 784, 757, 725, 745, 667, 683, 602, 557, 586,
      479, 529,
    ]
  ),
  ridge(
    54,
    [
      482, 535, 572, 683, 708, 660, 732, 781, 750, 809, 862, 819, 787, 824, 759, 701, 712, 649, 530,
      599, 485,
    ]
  ),
  ridge(
    99,
    [
      559, 575, 705, 671, 756, 779, 834, 848, 874, 903, 917, 884, 869, 831, 839, 795, 768, 700, 719,
      633, 646,
    ]
  ),
  ridge(
    188,
    [
      644, 715, 758, 789, 845, 857, 863, 894, 896, 920, 925, 927, 902, 864, 855, 827, 805, 792, 745,
      730, 702,
    ]
  ),
]
const WATER = Array.from({ length: 100 }, (_, i) => ({
  x: random('x' + i) * 2200 - 150,
  y: 880 + random('y' + i) * 214,
  width: random('w' + i) * 119 + 12,
}))
// 文章取自 1.5 秒的背景。推近到满屏后，保留右上方的飞鸟，再展开为 16:9。
const ARTICLE_TIME = 1.5
const ARTICLE_TOP = 180
const ARTICLE_HEIGHT = 840
export const ARTICLE_FOCUS = 1090
const ARTICLE_SCALE = 1080 / ARTICLE_HEIGHT

function waveX(x: number, index: number, time: number) {
  return x + 24 * Math.sin(time * 0.68 + index)
}

/** 取三道真实水纹的银幕坐标作为图标动画的起点。 */
export const RIPPLES = [12, 60, 63].map((i) => {
  const { x, y, width } = WATER[i]
  return {
    x: (waveX(x, i, ARTICLE_TIME) + width / 2 - ARTICLE_FOCUS) * ARTICLE_SCALE,
    y: (y - ARTICLE_TOP) * ARTICLE_SCALE,
    width: width * ARTICLE_SCALE,
  }
})

type SceneryProps = { time: number; poster?: boolean; article?: boolean }

const Scenery: FC<SceneryProps> = ({ time, poster, article }) => {
  const outro = time >= 26
  const t = poster ? ARTICLE_TIME : outro ? ARTICLE_TIME + (time - 26) : time
  const back = poster || article || outro ? 0 : move(t, 2.5, 4)
  const end = move(time, 26, 27.6)
  // 输入框出现前让落日和飞鸟让开。大窗口展示时只保留天光，避免边缘露出半轮太阳。
  const clearField = poster || article || outro ? 0 : move(t, 1.52, 2.74)
  const fieldLift = clearField * (1 - move(t, 5.85, 6.75))
  const sunX = poster ? 620 : 1516 + 246 * clearField + 114 * end
  const sunOpacity = 1 - move(t, 5.7, 6.15) + move(t, 10.7, 11.32) - move(t, 22.54, 22.94)
  const boatOffset = 120 * (move(t, 9.6, 11.3) - move(t, 17, 18.2))
  const prefix = article ? 'article-' : ''
  const height = outro ? ARTICLE_HEIGHT + (1080 - ARTICLE_HEIGHT) * end : 1080
  const width = (height * 16) / 9
  const center = 960 + (ARTICLE_FOCUS - 960) * (1 - end)
  const viewBox = article
    ? `0 ${ARTICLE_TOP} 1920 ${ARTICLE_HEIGHT}`
    : outro
      ? `${center - width / 2} ${ARTICLE_TOP * (1 - end)} ${width} ${height}`
      : '0 0 1920 1080'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={article ? 640 : 1920}
      height={article ? 280 : 1080}
      viewBox={viewBox}>
      <defs>
        <linearGradient id={prefix + 'sky'} x2="0" y2="1">
          <stop stopColor="#fbf9f3" />
          <stop offset="0.68" stopColor="#f5eddb" />
          <stop offset="1" stopColor="#e5e5d6" />
        </linearGradient>
        <linearGradient id={prefix + 'water'} x2="0" y2="1">
          <stop stopColor="#eee9d6" />
          <stop offset="1" stopColor="#b9cfc4" />
        </linearGradient>
        <radialGradient id={prefix + 'glow'}>
          <stop stopColor="#ffbf87" stopOpacity=".6" />
          <stop offset="1" stopColor="#fbd4b2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={prefix + 'mist'} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff9e9" stopOpacity=".87" />
        </linearGradient>
      </defs>
      <g opacity={1 - back * 0.36}>
        <path fill={`url(#${prefix}sky)`} d="M0 0H1920V1080H0Z" />
        <g transform={`translate(0 ${poster ? 52 : back * 76 + end * 54})`}>
          <g
            opacity={1 - move(t, 25.13, 25.55)}
            transform={`translate(${sunX},${poster ? 731 : 511 - t * 2 + end * 82 - back * 76 - clearField * 81 - fieldLift * 44})`}>
            <ellipse rx="505" ry="396" fill={`url(#${prefix}glow)`} />
            <g opacity={sunOpacity}>
              <circle r={poster ? 74 : 93 - fieldLift * 6} fill="#df8458" opacity=".91" />
              <g transform={`translate(${t * 4 - 90},0)`} fill="#ffefd9" opacity=".65">
                <path d="M-320 31Q-239 17 -180 20T-41 23L89 35Z M-143 63L121 52 299 63Z" />
              </g>
            </g>
          </g>
          {RIDGES.map((d, i) => (
            <g key={i} transform={`translate(${(t - 10) * (i + 1) * 2.1},0)`}>
              <path d={d} fill={['#c7cebe', '#90aaa0', '#5b8077', '#325a55'][i]} />
              {i !== 3 && <path d={d} fill={`url(#${prefix}mist)`} />}
            </g>
          ))}
          <path d="M0 876Q130 865 290 876T880 876H1920V1080H0Z" fill={`url(#${prefix}water)`} />
          {WATER.map(({ x, y, width }, i) => (
            <path
              key={i}
              d={`M${waveX(x, i, t)} ${y}h${width}`}
              stroke={i % 3 ? '#fffef8' : '#48786c'}
              strokeWidth={i % 3 ? 2 : 1}
              opacity={i % 3 ? 0.5 : 0.21}
            />
          ))}
          <g
            opacity={1 - move(t, 5.76, 6.22) + move(t, 10.45, 10.95)}
            transform={`translate(${619 + t * 11 + end * 269.5 - boatOffset},${931 + Math.sin(t * 2) * 2})`}>
            <path
              d="M-99 -14Q-16 0 81 -12L61 0H-75Z M-54 -10L-45 -27Q-27 -36 -5 -27L6 -9"
              fill="#2e4944"
            />
            <path
              d="M35 -10v-27l-8 8m8 -8l7 11m-3 -2l48 39"
              stroke="#2e4944"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="35" cy="-42" r="5" fill="#2e4944" />
            <path d="M-128 6H67m-145 9H30" stroke="#43645e" opacity=".44" strokeWidth="2" />
          </g>
        </g>
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            opacity={poster || outro ? 1 : 1 - move(t, 5.35, 6)}
            transform={`translate(${(poster ? 390 : 1630 - 100 * end) + i * 69 - (poster ? 0 : t * 5)} ${(poster ? 635 : 290) + 42 * i + 8 * Math.sin(t * 1.2 + i) + end * 75 - clearField * 142}) scale(${1 - i * 0.16})`}
            fill="none"
            stroke="#3b5350"
            strokeWidth="3.8"
            strokeLinecap="round"
            d={`M-32 ${-10 + 7 * Math.sin(t * 4 + i)} Q-10 -12 0 3 Q8 -12 30 ${-18 + 7 * Math.sin(t * 4 + i)}`}
          />
        ))}
      </g>
    </svg>
  )
}
Scenery.displayName = 'Scenery'

/** 与主题编辑器的静态 SVG 共用构图。 */
export const RiverIllustration: FC = () => <Scenery time={ARTICLE_TIME} article />
RiverIllustration.displayName = 'RiverIllustration'

export const Landscape: FC<{ poster?: boolean }> = ({ poster }) => {
  const time = useTime()
  return (
    <AbsoluteFill style={{ background: '#faf7ef' }}>
      <Scenery time={time} poster={poster} />
    </AbsoluteFill>
  )
}
Landscape.displayName = 'Landscape'
