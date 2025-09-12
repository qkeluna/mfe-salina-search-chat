import Icon from '@/assets/icons/Icon';

export const videoType: any = {
  dailymotion: (
    <Icon.Dailymotion className="-mt-3 aspect-square w-full fill-slate-800" />
  ),
  facebook: (
    <Icon.Facebook className="-mt-2 aspect-square w-full fill-[#4064AD]" />
  ),
  mixcloud: (
    <Icon.MixCloud className="-mt-2 aspect-square w-full fill-[#000]" />
  ),
  soundcloud: (
    <Icon.SoundCloud className="-mt-2 aspect-square w-full fill-[#FF5602]" />
  ),
  twitch: <Icon.Twitch className="-mt-2 aspect-square w-full fill-[#A96FFF]" />,
  vimeo: <Icon.Vimeo className="-mt-2 aspect-square w-full fill-[#15D5FF]" />,
  wistia: <Icon.Wistia className="-mt-2 aspect-square w-full fill-[#1D64EF]" />,
  youtube: (
    <Icon.YouTube className="-mt-2 aspect-square w-full fill-[#FF0000] p-0" />
  ),
  music: <Icon.YouTube className="-mt-2 aspect-square w-full fill-[#FF0000]" />,
  audio: <Icon.Audio3 className="w-full" />,
  // audio: <Audio3 className="w-full mr-2 aspect-auto text-[#9747FF]" />,
  video: <Icon.Video className="-mt-2 aspect-square w-full text-[#DD2025]" />,
  tunein: <Icon.Tunein className="-mt-2 aspect-square w-full fill-slate-800" />,
  bbc: <Icon.BBC className="-mt-2 aspect-square w-full fill-slate-800" />,
  spreaker: (
    <Icon.Spreaker className="-mt-2 aspect-square w-full fill-yellow-400" />
  ),
  file: <Icon.File width={40} height={40} className="text-[#3090FB]" />,
};
