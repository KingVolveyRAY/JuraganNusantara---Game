import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SplitWordTitleProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  immediate?: boolean;
}

export function SplitWordTitle({ text, as = 'h2', className = '', immediate = false }: SplitWordTitleProps) {
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const innerWords = el.querySelectorAll('.split-word-inner');
      if (immediate) {
        gsap.fromTo(
          innerWords,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'willChange',
          },
        );
      } else {
        gsap.fromTo(
          innerWords,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'willChange',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          },
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [text, immediate]);

  const Tag = as;

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.06em]"
        >
          <span className="split-word-inner inline-block will-change-transform">{word}</span>
        </span>
      ))}
    </Tag>
  );
}
