import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CINEMATIC_INTRO } from './cinematicAssets';

const SESSION_KEY = 'yasvik-cinematic-intro-seen';
const CREAM = '#FAF7EF';

/* Spice-cloud puffs for the built-in fallback and the reveal layer. */
const PUFFS = [
  { x: 50, y: 52, size: 90, color: 'rgba(179, 38, 30, 0.55)', delay: 0 },
  { x: 38, y: 44, size: 70, color: 'rgba(214, 154, 32, 0.55)', delay: 0.05 },
  { x: 62, y: 46, size: 74, color: 'rgba(196, 86, 27, 0.5)', delay: 0.08 },
  { x: 44, y: 64, size: 66, color: 'rgba(230, 180, 60, 0.45)', delay: 0.1 },
  { x: 58, y: 62, size: 80, color: 'rgba(160, 40, 28, 0.45)', delay: 0.12 },
  { x: 28, y: 56, size: 60, color: 'rgba(120, 150, 70, 0.35)', delay: 0.16 },
  { x: 72, y: 58, size: 62, color: 'rgba(214, 154, 32, 0.4)', delay: 0.18 },
  { x: 50, y: 30, size: 58, color: 'rgba(196, 86, 27, 0.35)', delay: 0.2 },
];

/* Grains thrown toward the camera in the fallback burst. */
const GRAINS = Array.from({ length: 26 }, (_, i) => {
  const angle = (i / 26) * Math.PI * 2;
  const reach = 28 + (i % 5) * 9;
  return {
    dx: Math.cos(angle) * reach,
    dy: Math.sin(angle) * reach,
    size: 6 + (i % 4) * 3,
    color: ['#B3261E', '#D69A20', '#F3EBD3', '#6E8F3A', '#C4561B'][i % 5],
    delay: 0.35 + (i % 6) * 0.03,
  };
});

/* Skip the intro for visitors who asked their browser to save data. */
function prefersSavedData() {
  try {
    return Boolean(navigator.connection?.saveData);
  } catch {
    return false;
  }
}

function hasSeenIntro() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* private mode: the intro may play again, which is fine */
  }
}

function CloudLayer({ image }) {
  if (image) {
    return <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />;
  }
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {PUFFS.map((puff, index) => (
        <div
          key={index}
          className="absolute rounded-full blur-3xl"
          style={{
            left: `${puff.x}%`,
            top: `${puff.y}%`,
            width: `${puff.size}vmax`,
            height: `${puff.size}vmax`,
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(circle, ${puff.color} 0%, transparent 68%)`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Stage 2: intro + cloud-to-hero transition.
 *
 * Plays the Higgsfield intro video when CINEMATIC_INTRO.video is set, or a
 * short built-in spice burst when it isn't. It ends on a spice cloud that
 * thins out and scales away to reveal the hero underneath, with no hard cut.
 */
export default function CinematicIntro() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState('idle'); // idle | playing | reveal | done
  const [showSkip, setShowSkip] = useState(false);
  const videoRef = useRef(null);
  const hasVideo = Boolean(CINEMATIC_INTRO.video || CINEMATIC_INTRO.videoWebm);

  useEffect(() => {
    if (reduceMotion || prefersSavedData() || hasSeenIntro()) {
      setPhase('done');
      return undefined;
    }
    markIntroSeen();
    setPhase('playing');
    const skipTimer = window.setTimeout(() => setShowSkip(true), 1000);
    // Built-in burst: hand over to the reveal after the grains fly out.
    const burstTimer = hasVideo ? null : window.setTimeout(() => setPhase('reveal'), 1500);
    // Safety net if the video never ends (blocked autoplay, slow network).
    const safetyTimer = window.setTimeout(() => setPhase((current) => (current === 'playing' ? 'reveal' : current)), 9000);
    return () => {
      window.clearTimeout(skipTimer);
      if (burstTimer) window.clearTimeout(burstTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [reduceMotion, hasVideo]);

  useEffect(() => {
    if (phase !== 'reveal') return undefined;
    const timer = window.setTimeout(() => setPhase('done'), 1300);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'reveal') return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        videoRef.current?.pause?.();
        setPhase('reveal');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const skip = () => {
    videoRef.current?.pause?.();
    setPhase('reveal');
  };

  return (
    <AnimatePresence>
      {phase === 'playing' || phase === 'reveal' ? (
        <motion.div
          key="cinematic-intro"
          className="fixed inset-0 z-[90] overflow-hidden"
          style={{ backgroundColor: phase === 'reveal' ? 'transparent' : CREAM }}
          role="presentation"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {phase === 'playing' && hasVideo ? (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              playsInline
              preload="auto"
              poster={CINEMATIC_INTRO.poster || undefined}
              onEnded={() => setPhase('reveal')}
              onError={() => setPhase('reveal')}
              aria-hidden="true"
            >
              {CINEMATIC_INTRO.videoWebm ? <source src={CINEMATIC_INTRO.videoWebm} type="video/webm" /> : null}
              {CINEMATIC_INTRO.video ? <source src={CINEMATIC_INTRO.video} type="video/mp4" /> : null}
            </video>
          ) : null}

          {phase === 'playing' && !hasVideo ? (
            <div className="absolute inset-0" aria-hidden="true">
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 0.2 }}
                animate={{ opacity: 1, scale: 1.1 }}
                transition={{ duration: 1.1, ease: [0.16, 0.84, 0.3, 1], delay: 0.25 }}
              >
                <CloudLayer image={CINEMATIC_INTRO.cloud} />
              </motion.div>
              {GRAINS.map((grain, index) => (
                <motion.span
                  key={index}
                  className="absolute left-1/2 top-1/2 rounded-full"
                  style={{ width: grain.size, height: grain.size * 1.6, backgroundColor: grain.color }}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                  animate={{ x: `${grain.dx}vw`, y: `${grain.dy}vh`, scale: 2.6, opacity: [0, 1, 1, 0], rotate: 180 + index * 20 }}
                  transition={{ duration: 1.1, ease: [0.2, 0.7, 0.3, 1], delay: grain.delay }}
                />
              ))}
            </div>
          ) : null}

          {phase === 'reveal' ? (
            <motion.div
              className="absolute inset-0"
              style={{ backgroundColor: CREAM }}
              initial={{ opacity: 1, scale: 1.1 }}
              animate={{ opacity: 0, scale: 1.35 }}
              transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
              aria-hidden="true"
            >
              <CloudLayer image={CINEMATIC_INTRO.cloud} />
            </motion.div>
          ) : null}

          {phase === 'playing' && showSkip ? (
            <button
              type="button"
              onClick={skip}
              aria-label="Skip intro"
              className="absolute bottom-6 right-6 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] border border-[#1F3D2B]/30 bg-white/80 px-5 py-2 font-inter text-sm font-bold text-[#1F3D2B] backdrop-blur transition-colors hover:bg-white"
            >
              Skip
            </button>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
