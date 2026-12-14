// The clips play only while they are on the screen. Who asked the system for less movement also gets the buttons to stop them.
const clips = document.querySelectorAll("video");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const watch = new IntersectionObserver((seen) => seen.forEach(({ target, isIntersecting }) => {
  if (!isIntersecting) target.pause();
  else if (!target.dataset.stopped) target.play().catch(() => { target.controls = true; });
}), { threshold: 0.25 });
clips.forEach((clip) => {
  clip.controls = calm;
  // Stopped by the person, not by leaving the screen: stays stopped.
  clip.addEventListener("pause", () => { const at = clip.getBoundingClientRect(); if (at.top < innerHeight * 0.6 && at.bottom > innerHeight * 0.4 && !document.hidden) clip.dataset.stopped = "1"; });
  clip.addEventListener("play", () => { delete clip.dataset.stopped; });
  watch.observe(clip);
});
