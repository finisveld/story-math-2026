function same(mark, other) {
  return other !== null && mark.id === other.id && mark.fraction === other.fraction &&
    mark.fallback === other.fallback && mark.long === other.long;
}

/**
 * Call changed() only for reader movement, not initial layout or restoration.
 * flush() commits pending movement and keeps tracking; dispose() also stops it.
 * Both return true for storage, false for memory only, or null for no write.
 */
export function track(repository, read, timers, delay = 500) {
  let baseline = repository.last();
  const previous = baseline && { ...baseline };
  let pending = null;
  let disposed = false;

  function cancel() {
    const job = pending;
    pending = null;
    if (job) timers.clearTimeout(job.handle);
    return job;
  }

  function flush() {
    const job = cancel();
    if (!job) return null;
    baseline = job.mark;
    // Another reader may already have saved this position during the delay.
    if (same(baseline, repository.last())) return null;
    return repository.remember(baseline);
  }

  function changed() {
    if (disposed) return;
    const value = read();
    if (value === null) return; // Keep any earlier valid movement pending.

    // Capture primitives now: the layout and even the read object can change.
    const { id, fraction, fallback = null, long = false } = value;
    const mark = { id, fraction, fallback, long };
    cancel(); // Returning to the baseline must also cancel a pending move.
    if (same(mark, baseline)) return;

    const job = { mark };
    pending = job;
    job.handle = timers.setTimeout(() => {
      // A cancelled callback may still run, and timer handles can be reused.
      if (pending === job) flush();
    }, delay);
  }

  function dispose() {
    disposed = true;
    return flush();
  }

  return { changed, flush, dispose, previous };
}
