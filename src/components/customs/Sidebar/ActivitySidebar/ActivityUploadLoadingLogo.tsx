import fileGif from '@/assets/gif/file.gif';

export const ActivityFileCardLoadingLogo = () => {
  return (
    <div className="h-[5rem] w-[5.5rem] overflow-hidden rounded-md bg-home-card px-[1.2rem] py-[1.2rem]">
      <div className="h-full w-full overflow-hidden">
        <img src={fileGif} alt="Salina" className="size-full scale-[1.3]" />
      </div>
    </div>
  );
};
