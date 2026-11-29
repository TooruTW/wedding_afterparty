import { useEffect, useRef, useState } from 'react'
import { ZoneActor } from './actors/ZoneActor'
import { GameGuideDialog } from './components/GameGuideDialog'
import { GuestDialog } from './components/GuestDialog'
import type { GuestFormValues } from './components/GuestForm'
import type { RegisterFormValues } from './components/AuthForms'
import { useVenueByTime } from './scene/useVenueByTime'
import { SceneCanvas } from './scene/SceneCanvas'
import {
  accountToFormValues,
  charactersToGuests,
  fetchCharacters,
  postLogin,
  postRegisterWithCharacters,
  saveCharacters,
  type Account,
} from './data/accounts'
import type { FakeGuest } from './data/fakeGuests'
import { clearAuthSession, getAuthSession, saveAuthSession } from './lib/authSession'
import { needsInitialCharacterSetup } from './lib/initialCharacters'
import { configForIndex, FLOOR_CAPACITY, pickSayIndices, scatterOntoFloor } from './scene/guestFloor'

const SAY_VISIBLE = 10
const SAY_ROTATE_MS = 5000
const SPLASH_MIN_MS = 1000
/** 遮罩起算點 = App 載入的時間；整支程式只有一個 App，不需要 per-instance */
const SPLASH_STARTED_AT = Date.now()

function App() {
  const venue = useVenueByTime()
  const [guests, setGuests] = useState<(FakeGuest | null)[]>(() =>
    Array.from({ length: FLOOR_CAPACITY }, () => null),
  )
  // ponytail: 只存「自己」；別人的帳號不該進前端
  const [me, setMe] = useState<Account | null>(null)
  const [seedGuests, setSeedGuests] = useState<GuestFormValues[]>()
  const [saying, setSaying] = useState(() => new Set<number>())
  const [sceneReady, setSceneReady] = useState(false)
  const [openDialog, setOpenDialog] = useState<'guest' | 'guide' | null>(null)
  const guestOpenRequest = useRef(0)
  const splashTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  async function reloadFloor() {
    const characters = await fetchCharacters()
    const next = scatterOntoFloor(charactersToGuests(characters))
    setGuests(next)
    setSaying(pickSayIndices(SAY_VISIBLE, next))
  }

  function applyOwnAccount(account: Account) {
    const ownCharacters = accountToFormValues(account)
    setMe(account)
    setSeedGuests(ownCharacters)
    return ownCharacters
  }

  async function handleLogin(email: string) {
    const account = await postLogin({ email })
    const guests = applyOwnAccount(account)
    saveAuthSession(email)
    return { guests, needsCharacterSetup: needsInitialCharacterSetup(guests, account) }
  }

  async function handleRegister(values: RegisterFormValues) {
    const account = await postRegisterWithCharacters(values)
    const ownCharacters = applyOwnAccount(account)
    saveAuthSession(account.email)
    await reloadFloor()
    return ownCharacters
  }

  function handleLogout() {
    clearAuthSession()
    setMe(null)
    setSeedGuests(undefined)
  }

  function closeGuestDialog() {
    setOpenDialog((current) => current === 'guest' ? null : current)
  }

  function handleGameGuideOpenChange(next: boolean) {
    if (next) {
      guestOpenRequest.current += 1
      setOpenDialog('guide')
    } else {
      setOpenDialog((current) => current === 'guide' ? null : current)
    }
  }

  /** 開啟前先抓完最新資料再翻開，dialog 才不會先閃一下舊角色 */
  async function handleDialogOpenChange(next: boolean) {
    const request = ++guestOpenRequest.current
    if (!next) {
      closeGuestDialog()
      return
    }
    const session = getAuthSession()
    try {
      await reloadFloor()
    } catch (cause) {
      console.error(cause)
    }
    if (session) {
      try {
        applyOwnAccount(await postLogin({ email: session.email }))
      } catch (cause) {
        console.error(cause)
        handleLogout()
      }
    }
    if (request === guestOpenRequest.current) setOpenDialog('guest')
  }

  async function handleSubmitGuests(values: GuestFormValues[]) {
    if (!me) throw new Error('請先登入或報名')
    await saveCharacters(me.id, values)
    await reloadFloor()
    const refreshed = await postLogin({ email: me.email })
    applyOwnAccount(refreshed)
    closeGuestDialog()
  }

  function handleSceneReady() {
    // ponytail: 遮罩至少 SPLASH_MIN_MS；場景更晚就緒就等到就緒再關
    const remain = Math.max(0, SPLASH_MIN_MS - (Date.now() - SPLASH_STARTED_AT))
    clearTimeout(splashTimer.current)
    splashTimer.current = setTimeout(() => {
      setSceneReady(true)
      if (getAuthSession() === null) setOpenDialog((current) => current ?? 'guest')
    }, remain)
  }

  useEffect(() => () => clearTimeout(splashTimer.current), [])

  useEffect(() => {
    let cancelled = false
    // setState 發生在 await 之後的非同步回呼，不是同步 effect body；規則看不穿 async
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reloadFloor().catch((cause) => {
      if (!cancelled) console.error(cause)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const session = getAuthSession()
    if (!session) return
    let cancelled = false
    postLogin({ email: session.email })
      .then((account) => {
        if (!cancelled) applyOwnAccount(account)
      })
      .catch(() => {
        if (!cancelled) clearAuthSession()
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setSaying(pickSayIndices(SAY_VISIBLE, guests))
    }, SAY_ROTATE_MS)
    return () => clearInterval(id)
  }, [guests])

  return (
    <div className="app">
      <SceneCanvas venue={venue} paused={openDialog !== null} onReady={handleSceneReady}>
        {guests.map((guest, index) =>
          guest ? (
            <ZoneActor
              key={guest.id}
              body={guest.body}
              name={guest.name}
              say={saying.has(index) ? guest.say : undefined}
              config={configForIndex(index)}
            />
          ) : null,
        )}
      </SceneCanvas>

      <GameGuideDialog open={openDialog === 'guide'} onOpenChange={handleGameGuideOpenChange} />
      <GuestDialog
        open={openDialog === 'guest'}
        onOpenChange={handleDialogOpenChange}
        onSubmit={handleSubmitGuests}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onLogout={handleLogout}
        seedGuests={seedGuests}
        loggedIn={me !== null}
      />

      {!sceneReady ? (
        <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-stone-50 text-stone-700">
          <div className="flex items-center gap-3 text-sm font-medium">
            <span aria-hidden className="size-4 rounded-full border-2 border-stone-300 border-t-stone-700 motion-safe:animate-spin" />
            正在準備派對會場…
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default App
