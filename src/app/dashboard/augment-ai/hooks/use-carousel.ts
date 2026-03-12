import { useState, useEffect, useRef } from 'react';

/**
 * Reusable hook for vertical text carousel animation.
 *
 * Rotates through `texts` every `holdTime` ms, animating the track element
 * via translateY.  When the last item is reached the track seamlessly resets
 * to the first item (items should be rendered twice in the DOM for the loop
 * to look continuous).
 *
 * @param texts  Array of carousel strings.
 * @param holdTime  Milliseconds each item stays visible (default 3000).
 * @param itemHeight  Pixel height of a single carousel item (default 60).
 * @returns `{ index, trackRef }` — current index and the ref to attach to
 *          the track wrapper element.
 */
export function useCarousel(
  texts: string[],
  holdTime = 3000,
  itemHeight = 60,
) {
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Rotate index every `holdTime` ms
  useEffect(() => {
    if (texts.length <= 1) return;

    const animationDuration = 800;

    const moveCarousel = () => {
      if (!trackRef.current) return;

      setIndex(prevIndex => {
        const nextIndex = prevIndex + 1;

        if (nextIndex >= texts.length) {
          // After the last real item finishes animating into view, snap back
          // to the first item without a visible transition, then re-enable it.
          setTimeout(() => {
            if (trackRef.current) {
              trackRef.current.style.transition = 'none';
              trackRef.current.style.transform = 'translateY(0)';

              setTimeout(() => {
                if (trackRef.current) {
                  trackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
                }
                setIndex(0);
              }, 50);
            }
          }, animationDuration);

          return texts.length; // temporarily set to length (the duplicate item)
        }

        return nextIndex;
      });
    };

    const interval = setInterval(moveCarousel, holdTime);
    return () => clearInterval(interval);
  }, [texts.length, holdTime]);

  // Animate the track transform whenever index changes
  useEffect(() => {
    if (!trackRef.current) return;

    const animationDuration = 600;

    if (
      !trackRef.current.style.transition ||
      trackRef.current.style.transition === 'none'
    ) {
      trackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    }

    trackRef.current.style.transform = `translateY(-${index * itemHeight}px)`;
  }, [index, itemHeight]);

  return { index, trackRef };
}
