const Video = ({ className }: { className: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
    >
      <path
        d="M8.66683 5.33337V18.6667M15.3335 5.33337V18.6667M5.3335 12H18.6668M5.3335 8.66671H8.66683M5.3335 15.3334H8.66683M15.3335 15.3334H18.6668M15.3335 8.66671H18.6668M6.78683 5.33337H17.2135C18.0162 5.33337 18.6668 5.98405 18.6668 6.78671V17.2134C18.6668 18.016 18.0162 18.6667 17.2135 18.6667H6.78683C5.98418 18.6667 5.3335 18.016 5.3335 17.2134V6.78671C5.3335 5.98405 5.98418 5.33337 6.78683 5.33337Z"
        // stroke="#27286D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Video;
