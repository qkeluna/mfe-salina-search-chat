import { useEffect, useState } from 'react';

// Shuffle animation component
const ShuffleLoadAnimation = ({ loadingText }: { loadingText: string }) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const loadingTexts: readonly string[] = [
    'This will be finished shortly',
    'Preparing your workspace',
    'Almost ready',
    'Just a moment please',
    'Getting things ready',
    'Loading your content',
  ] as const;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % loadingTexts.length);
    }, 800);

    return () => clearInterval(interval);
  }, [loadingTexts.length]);

  return (
    <div className="flex h-[400px] w-full flex-col items-center justify-center space-y-6">
      <div className="relative h-32 w-48">
        {/* First Card */}
        <div
          className="absolute flex h-24 w-40 flex-col justify-between rounded-lg border border-hover-main bg-background-main p-3 shadow-sm"
          style={{
            animation:
              'shuffleCard1 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            zIndex: 2,
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
        >
          <div className="space-y-1">
            <div className="h-2 w-20 rounded bg-folder-main" />
            <div className="h-1.5 w-16 rounded bg-hover-main" />
            <div className="h-1.5 w-24 rounded bg-hover-main" />
          </div>
          <div className="h-1.5 w-12 rounded bg-folder-main" />
        </div>

        {/* Second Card */}
        <div
          className="absolute flex h-24 w-40 flex-col justify-between rounded-lg border border-hover-main bg-background-main p-3 shadow-sm"
          style={{
            animation:
              'shuffleCard2 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            zIndex: 1,
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
        >
          <div className="space-y-1">
            <div className="h-2 w-24 rounded bg-folder-main" />
            <div className="h-1.5 w-20 rounded bg-hover-main" />
            <div className="w-18 h-1.5 rounded bg-hover-main" />
          </div>
          <div className="h-1.5 w-14 rounded bg-folder-main" />
        </div>
      </div>

      <div className="space-y-3 text-center">
        <h3 className="text-xl text-text-paragraph">
          Loading your {loadingText}
        </h3>
        <p className="min-h-[20px] text-sm text-placeholder-main transition-all duration-300 ease-in-out">
          {loadingTexts[currentTextIndex]}
        </p>
      </div>

      <style>
        {`
          @keyframes shuffleCard1 {
            0% {
              transform: translateX(0) translateY(0) rotate(0deg);
              opacity: 1;
            }
            25% {
              transform: translateX(30px) translateY(-8px) rotate(3deg);
              opacity: 1;
            }
            50% {
              transform: translateX(60px) translateY(0) rotate(0deg);
              opacity: 0.95;
            }
            75% {
              transform: translateX(30px) translateY(8px) rotate(-3deg);
              opacity: 1;
            }
            100% {
              transform: translateX(0) translateY(0) rotate(0deg);
              opacity: 1;
            }
          }

          @keyframes shuffleCard2 {
            0% {
              transform: translateX(60px) translateY(0) rotate(0deg);
              opacity: 0.95;
            }
            25% {
              transform: translateX(30px) translateY(8px) rotate(-3deg);
              opacity: 1;
            }
            50% {
              transform: translateX(0) translateY(0) rotate(0deg);
              opacity: 1;
            }
            75% {
              transform: translateX(30px) translateY(-8px) rotate(3deg);
              opacity: 1;
            }
            100% {
              transform: translateX(60px) translateY(0) rotate(0deg);
              opacity: 0.95;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ShuffleLoadAnimation;
