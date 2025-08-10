import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import AgeLoader from "./components/age-loader";
import BackgroundFX from "./components/background-fx";
import ParallaxHover from "./components/parallax-hover";

export default function Page() {
  const audioRef = useRef(null);
  const [musicStarted, setMusicStarted] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.1; // 20% volume
    }
  }, []);

  const startMusic = () => {
    const audio = audioRef.current;
    audio.play()
      .then(() => setMusicStarted(true))
      .catch(err => console.error("Error playing music:", err));
  };

  return (
    <main className="relative min-h-[100svh] w-full overflow-hidden bg-[#07070a] text-white">
      <audio ref={audioRef} src="/background.mp3" loop preload="auto" />

      {!musicStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <button
            onClick={startMusic}
            className="px-6 py-3 rounded-lg bg-rose-500 text-white font-semibold shadow-lg hover:bg-rose-600 transition"
          >
            Get Started 
          </button>
        </div>
      )}

      <BackgroundFX />
      <section className="relative z-10 mx-auto flex min-h-[100svh] max-w-4xl items-center justify-center px-4 py-16">
        <div className="w-full">
          <ParallaxHover intensity={8} glare>
            <div className="relative">
              <div className="pointer-events-none absolute -inset-[2px] rounded-3xl bg-[conic-gradient(at_top_left,theme(colors.rose.500),theme(colors.violet.500),theme(colors.amber.400),theme(colors.lime.400),theme(colors.rose.500))] opacity-70 blur-md" />
              <Card className="relative rounded-3xl border-white/10 bg-white/5 backdrop-blur-2xl">
                <CardHeader className="relative">
                  <div className="absolute -right-2 -top-2 h-24 w-24 rounded-full bg-rose-500/30 blur-3xl" />
                  <div className="absolute -left-6 -bottom-6 h-28 w-28 rounded-full bg-amber-500/30 blur-3xl" />
                  <CardTitle className="bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
                    {"Enter Your Age"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <AgeLoader />
                </CardContent>
              </Card>
            </div>
          </ParallaxHover>
        </div>
      </section>
    </main>
  );
}
