import UndrawImage from '@/assets/under_construction_undraw.svg';

const ComingSoon = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center">
      <img src={UndrawImage} alt="under-construction" className="h-[60%]" />
      <span className="mt-10 font-bold text-[32px] leading-normal">
        We&apos;re launching soon!
      </span>
      <span className="text-center text-2xl leading-normal">
        We&apos;re currently working on this page to give you a better
        experience.
      </span>
    </div>
  );
};

export default ComingSoon;
