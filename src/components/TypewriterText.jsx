import { useEffect, useRef, useState } from 'react';

export const TypewriterText = ({
  words,
  typeSpeed = 70,
  deleteSpeed = 40,
  pauseMs = 1800,
  loop = true,
  className = '',
}) => {
  const [text, setText] = useState(words[0] || '');
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [started, setStarted] = useState(loop);
  const ref = useRef(null);

  useEffect(() => {
    if (loop) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setText('');
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loop]);

  useEffect(() => {
    if (!started || !words.length) return;
    const current = words[wordIdx % words.length];

    if (!loop && text === current) return;

    let timer;
    if (!isDeleting && text === current) {
      timer = setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setWordIdx((i) => (i + 1) % words.length);
    } else {
      timer = setTimeout(
        () => {
          setText((prev) =>
            isDeleting
              ? current.slice(0, prev.length - 1)
              : current.slice(0, prev.length + 1)
          );
        },
        isDeleting ? deleteSpeed : typeSpeed
      );
    }
    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIdx, words, typeSpeed, deleteSpeed, pauseMs, loop, started]);

  return (
    <span ref={ref} className={className}>
      {text}
      <span className="inline-block w-[2px] h-[0.9em] bg-cyan-400 ml-1 align-middle animate-pulse" />
    </span>
  );
};
