/**
 * Calls `onChange(true)` when `el` comes within `rootMargin` of the viewport and
 * `onChange(false)` when it leaves. Returns a cleanup function.
 *
 * Used to pause work (render loops, video decoding) that nobody can see.
 */
export function observeVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
  rootMargin = '200px',
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) onChange(entry.isIntersecting);
    },
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Pauses every autoplaying <video> under `root` while it is off screen and resumes
 * it as it scrolls back near the viewport. Looks identical; saves decoding several
 * videos in the background while other animations run.
 */
export function pauseVideosWhenOffscreen(root: ParentNode): () => void {
  const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('video[autoplay]'));
  const cleanups = videos.map((video) =>
    observeVisibility(video, (visible) => {
      if (visible) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }),
  );
  return () => cleanups.forEach((fn) => fn());
}
