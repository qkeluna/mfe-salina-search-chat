/* eslint-disable react/jsx-no-useless-fragment */
import SalinaLogo from '@/assets/Unified-logo.svg';
import { ProfileAvatar, SalinaBot } from '@/assets/icons';
import {
  AvatarFallback,
  AvatarImage,
  Avatar as ImageAvatar,
} from '@/components/ui/avatar';
import { getInitials } from '@/lib/helpers/getInitials';
import { useAuthStore } from '@/zustand/stores/authStore';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import BodyText from '../Typography/BodyText';
import { Flex } from '../Wrappers';

interface Props {
  isFor: 'user' | 'Assistant';
}

const Avatar = ({ isFor }: Props) => {
  const { user } = useAuthStore();
  const isUser = isFor === 'user';

  return (
    <Flex
      variant="centered"
      className={`gap-2 my-3 w-fit ${isUser ? '' : 'flex-row-reverse'}`}
    >
      <BodyText
        level={3}
        className="w-full max-w-[300px] truncate text-[.938rem] leading-7 text-black"
      >
        {isUser ? ellipseText(user?.username || '', 20) : 'Salina'}
      </BodyText>
      <div className="w-10">
        {isFor === 'Assistant' && (
          <ImageAvatar className="h-8 w-8 !border-0">
            <AvatarImage asChild src={SalinaLogo}>
              <SalinaBot className="h-4 w-4" />
            </AvatarImage>
            <AvatarFallback className="flex items-center justify-center bg-white w-full border">
              {getInitials('Salina')}
            </AvatarFallback>
          </ImageAvatar>
        )}
        {isFor === 'user' && (
          <ImageAvatar className="!border-0">
            <AvatarImage
              className="object-cover"
              src={`${CONFIG.API_URL}${user?.profile_image}` || ''}
              alt="user"
            />
            <AvatarFallback>
              <ProfileAvatar className="w-8" />
            </AvatarFallback>
          </ImageAvatar>
        )}
      </div>
    </Flex>
  );
};

export default Avatar;
