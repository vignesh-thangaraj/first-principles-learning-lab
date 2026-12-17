// A single simulator executes each method indivisibly. This is not a cross-worker JS lock.
export function createMutex() {
  let owner = null
  function check(id) {
    if (id !== 'A' && id !== 'B') throw new RangeError('Choose A or B')
  }
  return {
    get owner() { return owner },
    tryLock(id) {
      check(id)
      if (owner !== null) return false
      owner = id
      return true
    },
    unlock(id) {
      check(id)
      if (owner !== id) throw new Error('Only the owner may unlock')
      owner = null
    }
  }
}
