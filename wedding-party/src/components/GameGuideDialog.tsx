import { Gamepad2 } from 'lucide-react'
import hunter from '../assets/image/partygame-hunter.jpg'
import hunterFinding from '../assets/image/partygame-hunter-catcha.jpg'
import hunterSeeking from '../assets/image/partygame-hunter-seeking.jpg'
import painter from '../assets/image/partygame-painter.jpg'
import painterHanging from '../assets/image/partygame-painter-hanging.jpg'
import painterPainting from '../assets/image/partygame-painter-painting.jpg'
import sampleDoll from '../assets/image/partygame-sample.jpg'
import hiddenDoll from '../assets/image/partygame-target-hiding.jpg'
import paintedDolls from '../assets/image/partygame-targets.jpg'
import { Button } from './ui/button'
import { Dialog, DialogTrigger, ScrollableDialogContent } from './ui/dialog'

type GameGuideDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type GuideIllustration = {
  src: string
  caption: string
  alt?: string
}

function GuideIllustrations({ images }: { images: GuideIllustration[] }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-2">
      {images.map(({ src, caption, alt }) => (
        <figure key={src} className="grid min-w-0 content-start gap-1.5 text-center">
          <img
            src={src}
            alt={alt ?? ''}
            decoding="async"
            className="h-24 w-full rounded-lg bg-white object-contain sm:h-28"
          />
          <figcaption className="text-xs text-muted-foreground">{caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function GameGuideDialog({ open, onOpenChange }: GameGuideDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-4 left-4 z-40 h-12 gap-2 rounded-full px-4 shadow-md">
          <Gamepad2 className="size-5" />
          遊戲說明
        </Button>
      </DialogTrigger>

      <ScrollableDialogContent title="畫畫躲貓貓" className="sm:max-w-lg">
        <div className="grid gap-5 leading-relaxed">
          <div className="grid gap-3 rounded-xl bg-muted p-3 sm:p-4">
            <div className="grid gap-1.5">
              <p className="text-base font-semibold">兩人一組，一位畫家、一位獵人</p>
              <p className="text-muted-foreground">畫家替人偶偽裝再藏起來，獵人負責找出藏在現場的人偶。</p>
            </div>
            <GuideIllustrations images={[
              { src: painter, caption: '畫家' },
              { src: hunter, caption: '獵人' },
              { src: sampleDoll, caption: '人偶', alt: '尚未上色的人偶' },
            ]} />
          </div>

          <section className="grid gap-2">
            <h3 className="flex flex-wrap items-center justify-between gap-2 text-base font-semibold">
              第一階段｜躲藏
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium">30 分鐘</span>
            </h3>
            <p>畫家離開基地，獵人留在基地等候。畫家可以自由使用材料替人偶偽裝，並在人偶身上留下自己的記號。藏好後，用手機拍一張近照和一張遠照，記錄躲藏位置。</p>
            <GuideIllustrations images={[
              { src: painterPainting, caption: '替人偶上色' },
              { src: painterHanging, caption: '放好人偶' },
              { src: hiddenDoll, caption: '偽裝範例', alt: '畫成磚紋的人偶融入磚牆' },
            ]} />
            <ul className="list-disc space-y-1 pl-5">
              <li>人偶不可放得比畫家的頭頂高，而且要能伸手直接拿到。</li>
              <li>不可用現場物品把人偶蓋住。</li>
              <li>不可向獵人透露任何人偶的位置，自己的隊友也一樣。</li>
            </ul>
          </section>

          <section className="grid gap-2 border-t pt-4">
            <h3 className="flex flex-wrap items-center justify-between gap-2 text-base font-semibold">
              第二階段｜尋找
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium">30 分鐘</span>
            </h3>
            <p>換獵人出發，畫家留在基地。每找到一隻人偶，就立刻帶回基地，再出發找下一隻。</p>
            <GuideIllustrations images={[
              { src: hunterSeeking, caption: '尋找人偶' },
              { src: hunterFinding, caption: '找到後帶回基地' },
            ]} />
          </section>

          <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t pt-4">
            <div className="grid gap-2">
              <h3 className="text-base font-semibold">怎麼計分</h3>
              <ul className="list-disc space-y-1 pl-5">
                <li>獵人每找到一隻人偶得 <strong>3 分</strong>。</li>
                <li>畫家的人偶每躲藏 <strong>1 分鐘得 1 分</strong>。</li>
              </ul>
              <p>兩人的分數相加，總分最高的一組可獲得神秘小禮物。</p>
            </div>
            <img src={paintedDolls} alt="" decoding="async" className="w-20 rounded-lg sm:w-28" />
          </section>
        </div>
      </ScrollableDialogContent>
    </Dialog>
  )
}
