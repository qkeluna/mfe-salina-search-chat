import fileGif from '@/assets/gif/file.gif';

export const ActivityFileCardLoadingLogo = () => {
  return (
    <div className="bg-home-card h-[5rem] w-[5.5rem] overflow-hidden px-[1.2rem] py-[1.2rem] rounded-md">
      <div className="overflow-hidden h-full w-full">
        <img src={fileGif} alt="Salina" className="size-full scale-[1.3]" />
      </div>
    </div>
  );
};
