import { Icon } from '@iconify/react';
import { Img } from 'react-image';

type Props = {
  imageUrlPreview: string;
};

const ImageModal = ({ imageUrlPreview }: Props) => {
  return (
    <div className="h-[30rem]">
      <Img
        className="h-full"
        src={imageUrlPreview}
        loader={
          <div className="h-[300px] w-[300px] flex items-center justify-center border border-solid border-gray-500">
            <Icon icon="svg-spinners:3-dots-fade" />
          </div>
        }
        unloader={
          <div className="rounded-md h-full w-full flex flex-col items-center justify-center border border-solid border-gray-500">
            <span className="text-xxs text-center">
              Oops! It seems like the image has expired and is no longer
              available for viewing or download. If you have a new one, feel
              free to generate for a fresh experience!
            </span>
          </div>
        }
        // height="100%"
        // width="100%"
        decode={false}
      />
    </div>
  );
};

export default ImageModal;
