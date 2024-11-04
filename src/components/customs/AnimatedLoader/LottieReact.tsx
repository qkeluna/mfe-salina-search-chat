import Lottie from 'lottie-react';

interface Props {
  animationData: any;
}

const LottieReact = ({ animationData }: Props) => {
  return <Lottie animationData={animationData} loop />;
};

export default LottieReact;
