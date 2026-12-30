import type { FC } from 'react'
import { AbsoluteFill, staticFile, Track, useVideoConfig } from 'remotion'
import { Audio } from '@remotion/media'
import { GENERATE_CLICK, LINK_PASTE, Opening, Paste } from './Opening'
import { Reading, Themes, Mobile } from './Preview'
import { CopyShot, Outro, Poster, SLOGAN } from './Closing'
import { Landscape } from './Landscape'
import { SANS, move } from './utils'

export const Film: FC = () => {
  const { fps } = useVideoConfig()
  // tap.wav 的第一处瞬态在 145 ms，按画面触发点反推音频起点。
  const tapAt = (time: number) => Math.round((time - 0.145) * fps)
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <Landscape />
      {/* 两段预览均有 12 帧淡出，放在下一镜头下方，避免 Studio 同轨重叠。 */}
      <Track name="预览">
        <Paste
          name="生成预览"
          title="粘贴文章链接"
          generateTitle="点击「生成预览」"
          from={3 * fps}
          durationInFrames={3 * fps + 12}
        />
        <Mobile
          name="手机预览"
          title={'发布前，\n预览手机排版'}
          from={17 * fps}
          durationInFrames={4 * fps + 12}
        />
      </Track>
      <Track name="浮槎">
        <Opening name="公众号排版" title="还在为公众号排版发愁吗？" durationInFrames={3 * fps} />
        <Reading
          name="排版前后对比"
          title="浮槎帮你排好整篇文章"
          previewTitle="自动适配不同屏幕"
          from={6 * fps}
          durationInFrames={5 * fps}
        />
        <Themes
          name="三套主题"
          title={'为文章挑个\n合适的主题'}
          from={11 * fps}
          durationInFrames={6 * fps}
        />
        <CopyShot
          name="复制与粘贴"
          copyTitle="一键复制"
          pasteTitle="粘贴到微信公众号编辑器"
          from={21 * fps}
          durationInFrames={5 * fps}
        />
        <Outro name="品牌收尾" title={SLOGAN} from={26 * fps} durationInFrames={4 * fps} />
      </Track>
      <Track name="操作音效">
        <Audio
          name="粘贴"
          src={staticFile('tap.wav')}
          from={tapAt(3 + LINK_PASTE)}
          durationInFrames={36}
          volume={0.52}
        />
        <Audio
          name="生成"
          src={staticFile('tap.wav')}
          from={tapAt(3 + GENERATE_CLICK)}
          durationInFrames={36}
          volume={0.9}
        />
        <Audio
          name="书卷"
          src={staticFile('tap.wav')}
          from={tapAt(13)}
          durationInFrames={36}
          volume={0.45}
        />
        <Audio
          name="青瓷"
          src={staticFile('tap.wav')}
          from={tapAt(15)}
          durationInFrames={36}
          volume={0.45}
        />
        <Audio
          name="复制"
          src={staticFile('tap.wav')}
          from={tapAt(21.75)}
          durationInFrames={36}
          volume={0.94}
        />
        <Audio
          name="粘贴到正文"
          src={staticFile('tap.wav')}
          from={tapAt(23.55)}
          durationInFrames={36}
          volume={0.74}
        />
      </Track>
      <Audio
        name="秋水长天"
        src={staticFile('river.wav')}
        playbackRate={0.96}
        durationInFrames={30 * fps}
        volume={(f) => move(f / fps, 28.7, 30, 1, 0)}
      />
    </AbsoluteFill>
  )
}
Film.displayName = 'Film'

export const Cover: FC = () => (
  <AbsoluteFill style={{ fontFamily: SANS }}>
    <Landscape poster />
    <Poster />
  </AbsoluteFill>
)
Cover.displayName = 'Cover'
