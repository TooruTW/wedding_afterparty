import { WANDER_SPAWN_GRIDS, ZONE_SLOTS } from './zones/zones'
import type { ZoneBehaviorConfig } from './zones/useZoneBehavior'
import type { FakeGuest } from '../data/fakeGuests'

/** 場上固定格子數；角色隨機塞進格子，人少才不會全擠在前面的聊天／坐下區 */
export const FLOOR_CAPACITY = 50

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j]!, arr[i]!]
  }
  return arr
}

/** 先填 slot，多出來的進 wander（spawn 循環用） */
export function configForIndex(index: number): ZoneBehaviorConfig {
  if (index < ZONE_SLOTS.length) {
    const slot = ZONE_SLOTS[index]!
    return { kind: 'slot', zoneId: slot.zoneId, slotId: slot.id }
  }
  const spawn =
    WANDER_SPAWN_GRIDS[(index - ZONE_SLOTS.length) % WANDER_SPAWN_GRIDS.length]!
  return { kind: 'wander', walkStyle: 'frenzy', spawnGrid: spawn }
}

/** 把角色隨機撒進固定長度場地；超過容量就隨機捨棄多餘的 */
export function scatterOntoFloor(guests: FakeGuest[], capacity = FLOOR_CAPACITY): (FakeGuest | null)[] {
  const floor: (FakeGuest | null)[] = Array.from({ length: capacity }, () => null)
  const indices = shuffleInPlace(Array.from({ length: capacity }, (_, i) => i))
  const placed = shuffleInPlace([...guests]).slice(0, capacity)
  for (let i = 0; i < placed.length; i++) floor[indices[i]!] = placed[i]!
  return floor
}

export function pickSayIndices(count: number, floor: (FakeGuest | null)[]) {
  const occupied = floor.flatMap((g, i) => (g ? [i] : []))
  shuffleInPlace(occupied)
  return new Set(occupied.slice(0, Math.min(count, occupied.length)))
}

{
  const demo = scatterOntoFloor(
    Array.from({ length: 3 }, (_, i) => ({
      id: `t${i}`,
      name: `t${i}`,
      face: 'bars' as const,
      say: '',
      body: { face: 'bars' as const, headSize: 1 as const },
    })),
    FLOOR_CAPACITY,
  )
  console.assert(demo.length === FLOOR_CAPACITY, 'floor is always capacity-long')
  console.assert(demo.filter(Boolean).length === 3, 'only real guests occupy cells')
}
