"use client";

import { useRef, useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function BackgroundMusic() {
  const ref = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(true);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (muted) {
      el.muted = false;
      el.volume = 0.3;
      el.play();
    } else {
      el.muted = true;
    }
    setMuted(!muted);
  };

  return (
    <>
      <audio ref={ref} src="/audio/bgm.mp3" autoPlay loop muted playsInline />
      {show && (
        <button
          onClick={toggle}
          aria-label={muted ? "Unmute music" : "Mute music"}
          className="fixed bottom-5 right-5 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-black/5 border border-black/10 text-black/60 hover:text-black hover:bg-black/10 dark:bg-white/10 dark:border-white/20 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/20 transition-all"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      )}
    </>
  );
}
