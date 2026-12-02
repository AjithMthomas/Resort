/** Fetches one frame or depth map. The HTTP cache is used first (frames are versioned), but a cached or
 *  passing failure is asked for again from the network, so one bad reply never sticks in a visitor's browser. */
export async function fetchBlob(url: string): Promise<Blob | null> {
  for (const cache of ["force-cache", "reload"] as const) {
    try {
      // a download that hangs is dropped and asked for again, so one stalled file cannot hold up the walk
      const r = await fetch(url, { cache, signal: AbortSignal.timeout(30000) });
      if (r.ok) return await r.blob();
    } catch {
      // offline: the second try goes to the network
    }
  }
  return null;
}

export async function fetchImage(url: string): Promise<ImageBitmap | null> {
  const blob = await fetchBlob(url);
  return blob ? createImageBitmap(blob).catch(() => null) : null;
}
