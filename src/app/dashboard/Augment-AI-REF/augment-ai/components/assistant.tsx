'use client';

import { Stack, Typography } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';

const fullTexts = [
  'Okay, the user provided a query about "Asset Fault Forecast and Environmental Impact Analysis" and the assistant\'s detailed response. I need to figure out the thought process behind that response.',
  "First, I'll break down the user's query. They mentioned two main components: asset fault forecasting and environmental impact analysis. The assistant's response is a structured presentation outline, so the thinking likely started with identifying the core needs here. The user probably wants to propose a system that predicts equipment failures and assesses their environmental effects.",
  "The assistant's response includes sections like problem statement, proposed solution, tech stack selection, implementation phases, and ROI. This suggests the assistant recognized the need for a comprehensive proposal that addresses both technical and business aspects. The deep-seated need might be not just to monitor assets but to integrate sustainability into operations, which is crucial for modern businesses.",
  'The mention of PrimeReact and a unified UI indicates the importance of user-friendly interfaces for complex data. The assistant likely considered how to present data clearly to different stakeholders, hence the dashboards for maintenance teams and environmental metrics for leadership.',
  'Including phases like PoC and pilot shows an understanding of risk management—starting small to validate the approach. The ROI section ties everything to business value, highlighting cost savings and sustainability, which are key for getting buy-in from higher-ups.\n The assistant probably assumed the user needs a convincing proposal for stakeholders, balancing technical details with strategic benefits. They emphasized integration with existing systems (ERP, SCADA) to ensure feasibility and avoid silos.',
  'Overall, the thought process revolved around creating a holistic solution that not only predicts faults but also aligns with broader organizational goals like sustainability and efficiency, using a tech stack that ensures scalability and ease of use.',
];

const finalText =
  'Of course. Here is a comprehensive presentation deck structured around the themes of "Asset Fault Forecast and Environmental Impact Analysis," positioning a unified tech stack as the critical enabler.';

interface AssistantProps {
  onTypingComplete?: () => void;
  skipAnimation?: boolean; // If true, show final content immediately without typing animation
}

const Assistant: React.FC<AssistantProps> = ({ onTypingComplete, skipAnimation = false }) => {
  const [displayedTexts, setDisplayedTexts] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [loadingDots, setLoadingDots] = useState<string>('.');
  const [currentReadingIndex, setCurrentReadingIndex] = useState<number>(0);
  const componentRef = useRef<HTMLDivElement>(null);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    // If skipAnimation is true, show all content immediately
    if (skipAnimation) {
      hasStartedRef.current = true;
      setDisplayedTexts([...fullTexts, finalText]);
      setIsTyping(false);
      return;
    }

    if (hasStartedRef.current) return;

    const startTyping = () => {
      hasStartedRef.current = true;
      setIsTyping(true);

      let currentTextIndex = 0;
      let currentCharIndex = 0;
      const typingSpeed = 1; // milliseconds per character

      const typeNextCharacter = () => {
        if (currentTextIndex < fullTexts.length) {
          const currentText = fullTexts[currentTextIndex];

          if (currentCharIndex < currentText.length) {
            const textToShow = currentText.substring(0, currentCharIndex + 1);
            setDisplayedTexts((prev) => {
              const newTexts = [...prev];
              newTexts[currentTextIndex] = textToShow;
              return newTexts;
            });
            currentCharIndex++;
            setTimeout(typeNextCharacter, typingSpeed);
          } else {
            // Move to next text
            currentTextIndex++;
            currentCharIndex = 0;
            if (currentTextIndex < fullTexts.length) {
              setTimeout(typeNextCharacter, typingSpeed * 10); // Small pause between texts
            } else {
              // Start typing final text
              typeFinalText();
            }
          }
        }
      };

      const typeFinalText = () => {
        let charIndex = 0;
        const typeChar = () => {
          if (charIndex < finalText.length) {
            const textToShow = finalText.substring(0, charIndex + 1);
            setDisplayedTexts((prev) => {
              const newTexts = [...prev];
              newTexts[fullTexts.length] = textToShow;
              return newTexts;
            });
            charIndex++;
            setTimeout(typeChar, typingSpeed);
          } else {
            setIsTyping(false);
            // Call callback when typing is complete
            if (onTypingComplete) {
              onTypingComplete();
            }
          }
        };
        setTimeout(typeChar, typingSpeed * 20); // Pause before final text
      };

      typeNextCharacter();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasStartedRef.current) {
            startTyping();
          }
        });
      },
      { threshold: 0.1 }
    );

    const currentRef = componentRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [skipAnimation, onTypingComplete]);

  // Animate loading dots
  useEffect(() => {
    if (!isTyping) return;

    const interval = setInterval(() => {
      setLoadingDots((prev) => {
        if (prev === '.') return '..';
        if (prev === '..') return '...';
        return '.';
      });
    }, 500); // Change dots every 500ms

    return () => clearInterval(interval);
  }, [isTyping]);

  // Switch between reading messages every 5 seconds
  useEffect(() => {
    if (!isTyping) {
      setCurrentReadingIndex(0);
      return;
    }

    // Show first message for 5 seconds, then switch to second
    const timer = setTimeout(() => {
      setCurrentReadingIndex(1);
    }, 5000); // 5 seconds

    return () => clearTimeout(timer);
  }, [isTyping]);

  return (
    <Stack
      ref={componentRef}
      direction="column"
      spacing={2}
    >
      <Typography sx={{ fontSize: '16px' }} variant="body2">Thought for 13 seconds</Typography>

      {isTyping && (
        <Stack direction="column">
          {currentReadingIndex === 0 && (
            <Typography sx={{ fontSize: '16px' }} variant="body2" color="primary.main">
              Reading Location Assets{loadingDots}
            </Typography>
          )}
          {currentReadingIndex === 1 && (
            <Typography sx={{ fontSize: '16px' }} variant="body2" color="primary.main">
              Reading Project Tasks{loadingDots}
            </Typography>
          )}
        </Stack>
      )}

      <Stack
        sx={{ pl: 2.5, py: 0.5, borderLeft: '1px solid #9AA4B2' }}
        spacing={2}
      >
        {fullTexts.map((fullText, index) => {
          const displayedText = displayedTexts[index] || '';
          const isCurrentlyTyping =
            isTyping && displayedText && displayedText.length < fullText.length;
          const isLastTypingText =
            isTyping &&
            displayedText &&
            index === displayedTexts.length - 1 &&
            displayedTexts.length <= fullTexts.length;

          return (
            <Typography
              key={index}
              sx={{ fontSize: '16px' }}
              variant={index === 0 ? 'body1' : 'body1'}
              color="text.secondary"
            >
              {displayedText}
              {(isCurrentlyTyping || isLastTypingText) && (
                <span
                  style={{
                    display: 'inline-block',
                    animation: 'blink 1s infinite',
                  }}
                >
                  |
                </span>
              )}
            </Typography>
          );
        })}
      </Stack>
      {displayedTexts.length > fullTexts.length && (
        <Typography sx={{ fontSize: '16px' }} variant="body1">
          {displayedTexts[fullTexts.length]}
          {isTyping &&
            displayedTexts[fullTexts.length] &&
            displayedTexts[fullTexts.length].length < finalText.length && (
              <span
                style={{
                  display: 'inline-block',
                  animation: 'blink 1s infinite',
                }}
              >
                |
              </span>
            )}
        </Typography>
      )}
      <style>
        {`
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
        `}
      </style>
    </Stack>
  );
};

export default Assistant;
