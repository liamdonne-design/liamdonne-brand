"use client";

import { useEffect, useRef, type VideoHTMLAttributes } from "react";

/**
 * A muted, looping, inline video that really autoplays on iOS. React sets
 * `muted` as a property after hydration but never writes the attribute into
 * the server HTML, so Safari sees an unmuted video and shows its play button
 * instead of starting it. Forcing muted and calling play() on mount fixes it.
 *
 * Safari can still refuse or pause it: when it starts while hidden (the home
 * preloader), when it scrolls back into view, when the tab comes back, or in
 * Low Power Mode. So it tries again each time it shows up on screen, when the
 * page becomes visible, and on the first touch anywhere; and the native
 * "play" overlay is hidden (globals.css) so a paused one reads as a still.
 */
export default function LoopVideo(props: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.defaultMuted = true;
    v.muted = true;
    v.setAttribute("muted", "");
    const play = () => {
      if (v.paused) v.play().catch(() => {});
    };
    play();

    const io = new IntersectionObserver(([e]) => e.isIntersecting && play());
    io.observe(v);
    // the home preloader keeps the page at opacity 0, then drops "intro-on"
    const mo = new MutationObserver(play);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onVisible = () => document.visibilityState === "visible" && play();
    document.addEventListener("visibilitychange", onVisible);
    // Low Power Mode only lets a video start from a user gesture
    const onTouch = () => play();
    document.addEventListener("touchstart", onTouch, { passive: true });
    document.addEventListener("pointerdown", onTouch, { passive: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("touchstart", onTouch);
      document.removeEventListener("pointerdown", onTouch);
    };
  }, [props.src]);

  return <video ref={ref} autoPlay muted loop playsInline disablePictureInPicture data-loop-video {...props} />;
}
