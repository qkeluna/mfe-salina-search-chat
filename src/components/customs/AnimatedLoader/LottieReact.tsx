import Lottie from 'lottie-react';

interface Props {
  animationData: any;
  className?: string;
}

const LottieReact = ({ animationData, className }: Props) => {
  return <Lottie className={className} animationData={animationData} loop />;
};

export default LottieReact;
