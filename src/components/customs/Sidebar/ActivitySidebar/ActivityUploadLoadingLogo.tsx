import fileGif from '@/assets/gif/file.gif';

export const ActivityFileCardLoadingLogo = () => {
  return (
    <div className="size-[50px] overflow-hidden rounded-md">
      <div className="h-full w-full overflow-hidden">
        <img src={fileGif} alt="Salina" className="size-full scale-[1.3]" />
      </div>
    </div>
  );
};
