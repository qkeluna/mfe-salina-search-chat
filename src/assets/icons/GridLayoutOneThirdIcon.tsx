const GridLayoutOneThirdIcon = ({ className }: { className: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 16 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 1.29688C0 0.74459 0.447715 0.296875 1 0.296875H5V16.2969H1C0.447715 16.2969 0 15.8492 0 15.2969V1.29688Z"
        fill="black"
      />
      <rect x="6" y="0.296875" width="4" height="16" fill="black" />
      <path
        d="M11 0.296875H15C15.5523 0.296875 16 0.74459 16 1.29688V15.2969C16 15.8492 15.5523 16.2969 15 16.2969H11V0.296875Z"
        fill="black"
      />
    </svg>
  );
};

export default GridLayoutOneThirdIcon;
