import { useMemo } from 'react'
import { PhonePreview } from '../../../components'
import { normalizeArticleDom } from '../../../pipeline/normalize'
import { highlightArticleHtml } from '../../../theme/highlight'
import autumnRiver from './autumn-river.svg?raw'

const SAMPLE_TITLE = '示例'

const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(autumnRiver)}`

/** 王勃《滕王阁序》节选，分节标题和读序札记为示例编排 */
const SAMPLE_ARTICLE = `
<h1>滕王阁序</h1>
<p>唐 · 王勃（节选）</p>
<h2>洪都胜地</h2>
<p>豫章故郡，洪都新府。星分翼轸，地接衡庐。襟三江而带五湖，控蛮荆而引瓯越。物华天宝，龙光射牛斗之墟；人杰地灵，徐孺下陈蕃之榻。</p>
<h2>秋日登阁</h2>
<p>时维九月，序属三秋。潦水尽而寒潭清，烟光凝而暮山紫。俨骖騑于上路，访风景于崇阿。临帝子之长洲，得天人之旧馆。层峦耸翠，上出重霄；飞阁流丹，下临无地。鹤汀凫渚，穷岛屿之萦回；桂殿兰宫，即冈峦之体势。</p>
<h3>俯瞰江天</h3>
<p>披绣闼，俯雕甍。山原旷其盈视，川泽纡其骇瞩。闾阎扑地，钟鸣鼎食之家；舸舰弥津，青雀黄龙之舳。云销雨霁，彩彻区明。</p>
<blockquote><p>落霞与孤鹜<sup>1</sup>齐飞，秋水共长天一色。</p></blockquote>
<p>渔舟唱晚，响穷彭蠡之滨；雁阵惊寒，声断衡阳之浦。</p>
<figure>
  <img src="${SAMPLE_IMAGE}" alt="落日映照群山，飞鸟掠过江面，渔舟驶向远方" />
  <figcaption>图 1 · 秋水长天</figcaption>
</figure>
<hr />
<h2>读序札记</h2>
<h3>字词简注</h3>
<table>
  <thead><tr><th>字词</th><th>读音</th><th>句中含义</th></tr></thead>
  <tbody>
    <tr><td>潦水</td><td>lǎo shuǐ</td><td>雨后积水</td></tr>
    <tr><td>绣闼</td><td>xiù tà</td><td>装饰华美的门</td></tr>
    <tr><td>雕甍</td><td>diāo méng</td><td>雕饰华美的屋脊</td></tr>
  </tbody>
</table>
<h4>景物的次序</h4>
<ul>
  <li>先写潭水、暮山和楼阁，交代登临所见。</li>
  <li>再写落霞、孤鹜和秋水，视线从楼阁推向江天。</li>
  <li>末尾由渔歌和雁声收束，把远景落到听觉上。</li>
</ul>
<h5>摘句对读</h5>
<p>将上下句分别记作 A<sub>1</sub> 和 A<sub>2</sub>，录入 <code>couplet</code>，便于并排对读。</p>
<figure class="code-block">
<figcaption>couplet.ts</figcaption>
<pre><code class="language-typescript">const couplet = {
  a1: '落霞与孤鹜齐飞',
  a2: '秋水共长天一色',
}</code></pre>
</figure>
<h6>注 1 · 孤鹜</h6>
<p>鹜读 wù。孤鹜指独飞的野鸭。</p>
`

type SamplePreviewProps = {
  styleCss: string
  variables: Record<string, string>
}

/** 主题配置页左侧：固定示例文章，使用当前草稿实时渲染 */
export const SamplePreview = ({ styleCss, variables }: SamplePreviewProps) => {
  const sampleHtml = useMemo(() => {
    const doc = new DOMParser().parseFromString(SAMPLE_ARTICLE, 'text/html')
    normalizeArticleDom(doc, SAMPLE_TITLE)
    return highlightArticleHtml(doc.body.innerHTML)
  }, [])

  return (
    <PhonePreview
      title={SAMPLE_TITLE}
      ariaLabel="主题预览"
      styleCss={styleCss}
      variables={variables}
      html={sampleHtml}
      className="border-r border-divider"
    />
  )
}

SamplePreview.displayName = 'SamplePreview'
