import Icon from '@/assets/icons/Icon';

export const videoType: any = {
  dailymotion: (
    <Icon.Dailymotion className="aspect-square w-full -mt-3 fill-slate-800" />
  ),
  facebook: (
    <Icon.Facebook className="aspect-square w-full -mt-2 fill-[#4064AD] " />
  ),
  mixcloud: (
    <Icon.MixCloud className="aspect-square w-full -mt-2 fill-[#000]" />
  ),
  soundcloud: (
    <Icon.SoundCloud className="aspect-square w-full -mt-2 fill-[#FF5602] " />
  ),
  twitch: <Icon.Twitch className="aspect-square w-full -mt-2 fill-[#A96FFF]" />,
  vimeo: <Icon.Vimeo className="aspect-square w-full -mt-2 fill-[#15D5FF]" />,
  wistia: <Icon.Wistia className="aspect-square w-full -mt-2 fill-[#1D64EF]" />,
  youtube: (
    <Icon.YouTube className="aspect-square w-full -mt-2 p-0 fill-[#FF0000]" />
  ),
  music: <Icon.YouTube className="aspect-square w-full -mt-2 fill-[#FF0000]" />,
  audio: <Icon.Audio3 className="w-full" />,
  // audio: <Audio3 className="w-full mr-2 aspect-auto text-[#9747FF]" />,
  video: <Icon.Video className="aspect-square w-full -mt-2 text-[#DD2025] " />,
  tunein: <Icon.Tunein className="aspect-square w-full -mt-2 fill-slate-800" />,
  bbc: <Icon.BBC className="aspect-square w-full -mt-2 fill-slate-800" />,
  spreaker: (
    <Icon.Spreaker className="aspect-square w-full -mt-2 fill-yellow-400" />
  ),
  file: <Icon.File width={40} height={40} className="text-[#3090FB]" />,
};
