import UnderMaintenance from '@/assets/undraw_server_down.svg';

const UnderConstruction = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-text-paragraph">
      <img src={UnderMaintenance} alt="under-construction" />
      <span className="mt-6 font-bold text-[32px] leading-normal">
        Oops! We are under maintenance.
      </span>
      <span className="text-center text-2xl leading-normal">
        Sorry, the page you&apos;re looking for is under maintenance and will be
        back soon.
      </span>
    </div>
  );
};

export default UnderConstruction;
