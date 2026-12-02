/** Fetches one frame or depth map. The HTTP cache is used first (frames are versioned), but a cached or
 *  passing failure is asked for again from the network, so one bad reply never sticks in a visitor's browser. */
export async function fetchImage(url: string): Promise<ImageBitmap | null> {
  for (const cache of ["force-cache", "reload"] as const) {
    try {
      const r = await fetch(url, { cache });
      if (r.ok) return await createImageBitmap(await r.blob());
    } catch {
      // offline or an unreadable image: the second try goes to the network
    }
  }
  return null;
}
