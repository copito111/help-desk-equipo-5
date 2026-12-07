import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Configura efectos de scroll con GSAP (topbar flotante tipo Apple, barra de progreso
 * y entrada breve de secciones) respetando prefers-reduced-motion y tema claro/oscuro.
 */
export function useGsapScrollEffects({
  scopeRef,
  topbarRef,
  progressRef,
  deps = [],
}) {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        if (topbarRef?.current) {
          gsap.to(topbarRef.current, {
            y: -2,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: '140px top',
              scrub: 0.35,
              onUpdate: (self) => {
                if (topbarRef.current) {
                  topbarRef.current.classList.toggle('is-scrolled', self.progress > 0.15);
                }
              },
            },
          });
        }

        if (progressRef?.current) {
          gsap.fromTo(
            progressRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: document.documentElement,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.2,
              },
            }
          );
        }

        const sections = gsap.utils.toArray('[data-gsap-reveal]');
        if (sections.length > 0) {
          gsap.fromTo(
            sections,
            { y: 6, opacity: 0.75 },
            {
              y: 0,
              opacity: 1,
              duration: 0.24,
              stagger: 0.035,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }, scopeRef);

      return () => ctx.revert();
    });

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      mm.revert();
    };
  }, deps);
}
