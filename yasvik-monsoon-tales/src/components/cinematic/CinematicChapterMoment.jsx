import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { CINEMATIC_CHAPTER_VIDEOS } from './cinematicAssets';

const INK = '#1F3D2B';

/* Where each falling item comes to rest, as % of the stage. */
const REST = [
  { x: 18, y: 66, size: 150, rotate: -12 },
  { x: 40, y: 74, size: 120, rotate: 8 },
  { x: 62, y: 68, size: 160, rotate: -6 },
  { x: 82, y: 72, size: 124, rotate: 14 },
  { x: 30, y: 52, size: 96, rotate: 20 },
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* Gravity: distance fallen grows with the square of time (here, scroll). */
function useFall(progress, start, end) {
  return useTransform(progress, (p) => {
    const t = clamp01((p - start) / (end - start));
    return t * t;
  });
}

function FallingItem({ image, rest, index, progress, accent }) {
  const start = 0.08 + index * 0.07;
  const end = start + 0.32;
  const fall = useFall(progress, start, end);
  const y = useTransform(fall, (f) => `${(1 - f) * -110}vh`);
  const rotate = useTransform(fall, (f) => rest.rotate + (1 - f) * (index % 2 ? 90 : -90));
  // Small bounce just after landing.
  const bounce = useTransform(progress, [end, end + 0.03, end + 0.06], [0, -14, 0]);
  const puffScale = useTransform(progress, [end - 0.01, end + 0.1], [0.2, 1.8]);
  const puffOpacity = useTransform(progress, [end - 0.01, end + 0.02, end + 0.12], [0, 0.55, 0]);

  return (
    <div
      className="absolute"
      style={{ left: `${rest.x}%`, top: `${rest.y}%`, width: rest.size, height: rest.size, transform: 'translate(-50%, -50%)' }}
    >
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[80%] h-[140%] w-[220%] rounded-full blur-2xl"
        style={{
          x: '-50%',
          y: '-50%',
          scale: puffScale,
          opacity: puffOpacity,
          background: `radial-gradient(ellipse, ${accent} 0%, transparent 70%)`,
        }}
        aria-hidden="true"
      />
      <motion.div style={{ y, rotate }} className="h-full w-full">
        <motion.div style={{ y: bounce }} className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_22px_44px_rgba(75,45,34,0.2)]">
          <OptimizedImage src={image} alt="" aria-hidden="true" preset="thumb" className="h-full w-full object-cover" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function HoneyDrip({ progress, accent }) {
  const stretch = useTransform(progress, [0.1, 0.7], [0.05, 1]);
  const dropY = useTransform(progress, [0.7, 0.9], ['0vh', '60vh']);
  const dropOpacity = useTransform(progress, [0.68, 0.72, 0.88, 0.92], [0, 1, 1, 0]);
  return (
    <div className="pointer-events-none absolute left-1/2 top-0 h-[62%] w-10 -translate-x-1/2" aria-hidden="true">
      <motion.div
        className="absolute left-1/2 top-0 w-5 -translate-x-1/2 rounded-b-full"
        style={{
          height: '100%',
          scaleY: stretch,
          transformOrigin: 'top',
          background: `linear-gradient(180deg, ${accent}cc, ${accent})`,
          boxShadow: `0 0 24px ${accent}66`,
        }}
      />
      <motion.div
        className="absolute left-1/2 top-full h-9 w-7 -translate-x-1/2 rounded-[50%_50%_50%_50%/60%_60%_40%_40%]"
        style={{ y: dropY, opacity: dropOpacity, backgroundColor: accent, boxShadow: `0 0 18px ${accent}88` }}
      />
    </div>
  );
}

function ScrubbedVideo({ src, progress }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.pause();
  }, []);
  useMotionValueEvent(progress, 'change', (p) => {
    const video = ref.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = clamp01((p - 0.05) / 0.8) * video.duration;
  });
  return <video ref={ref} src={src} muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />;
}

/**
 * Stage 3: one scroll-driven signature moment per chapter. The section is
 * taller than the screen and its stage sticks while you scroll through it:
 * product photos fall with gravity and land in a puff of the chapter's
 * colour (honey gets a stretching drip). A Higgsfield clip set in
 * CINEMATIC_CHAPTER_VIDEOS replaces the photos and is scrubbed by scroll.
 */
export default function CinematicChapterMoment({ chapter, index, images }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12, 0.82, 1], [0.35, 1, 1, 0.2]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1.06, 0.96]);
  const video = CINEMATIC_CHAPTER_VIDEOS[chapter.key];
  const items = images.slice(0, REST.length);

  // Pin the stage with a transform instead of CSS sticky: the site layout
  // sets overflow-x: hidden on an ancestor, which stops sticky from working.
  const travel = useMotionValue(0);
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      travel.set(Math.max(0, el.offsetHeight - window.innerHeight));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [travel]);
  const pinY = useTransform([scrollYProgress, travel], ([p, t]) => p * t);

  if (reduceMotion) {
    return (
      <div className="relative flex h-[60svh] items-center justify-center overflow-hidden" style={{ backgroundColor: chapter.tint }}>
        <h2 className="relative z-[1] px-4 text-center font-cormorant text-6xl font-bold leading-none md:text-8xl" style={{ color: INK }}>
          {chapter.title}
        </h2>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[150vh] overflow-hidden md:h-[180vh]" style={{ backgroundColor: chapter.tint }}>
      <motion.div className="absolute left-0 top-0 h-screen w-full overflow-hidden will-change-transform" style={{ y: pinY }}>
        {video ? <ScrubbedVideo src={video} progress={scrollYProgress} /> : null}

        <motion.div className="absolute inset-0 z-[1] flex items-center justify-center px-4" style={{ opacity: titleOpacity, scale: titleScale }}>
          <div className="text-center">
            <p className="font-inter text-[11px] font-bold uppercase tracking-[0.28em]" style={{ color: chapter.accent }}>
              Chapter {index + 1}
            </p>
            <p className="mt-3 font-cormorant text-[16vw] font-bold uppercase leading-[0.85] md:text-[9rem]" style={{ color: INK }} aria-hidden="true">
              {chapter.title}
            </p>
          </div>
        </motion.div>

        {!video && chapter.moment === 'drip' ? <HoneyDrip progress={scrollYProgress} accent={chapter.accent} /> : null}

        {!video ? (
          <div className="absolute inset-0 z-[2] scale-[0.62] sm:scale-100" aria-hidden="true">
            {items.map((image, itemIndex) => (
              <FallingItem key={`${chapter.key}-${itemIndex}`} image={image} rest={REST[itemIndex]} index={itemIndex} progress={scrollYProgress} accent={`${chapter.accent}88`} />
            ))}
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}
