import type { FC } from 'react'
import { Composition, Still } from 'remotion'
import { Film, Cover } from './Composition'

export const RemotionRoot: FC = () => (
  <>
    <Composition
      id="Fucha"
      component={Film}
      durationInFrames={1800}
      fps={60}
      width={1920}
      height={1080}
    />
    <Still id="Cover" component={Cover} width={1920} height={1080} />
  </>
)
RemotionRoot.displayName = 'RemotionRoot'
