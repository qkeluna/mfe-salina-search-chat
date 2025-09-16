import UndrawImage from '@/assets/under_construction_undraw.svg';

const ComingSoon = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <img src={UndrawImage} alt="under-construction" className="h-[60%]" />
      <span className="mt-10 text-[32px] font-bold leading-normal">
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
