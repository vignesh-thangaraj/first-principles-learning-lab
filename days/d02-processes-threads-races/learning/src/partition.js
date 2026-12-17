// Nonnegative IDs are ready. Only the prefix before cut is certified ready.
export function partition(ids, emit) {
  for (const id of ids) {
    if (!Number.isSafeInteger(id)) throw new RangeError('Use safe integer job IDs')
  }
  let cut = 0
  for (let scan = 0; scan < ids.length; scan++) {
    if (ids[scan] >= 0) {
      const held = ids[cut]
      ids[cut] = ids[scan]
      ids[scan] = held
      cut++
    }
    if (emit) emit({ scan, cut, ids: [...ids] })
  }
  return cut
}
