import {
  Dailymotion,
  Facebook,
  MixCloud,
  SoundCloud,
  Twitch,
  Vimeo,
  Wistia,
  YouTube,
  Video,
  Tunein,
  BBC,
  Spreaker,
  // FileAudio,
  File,
  Audio3,
} from '@/assets/icons';

export const videoType: any = {
  dailymotion: (
    <Dailymotion className="aspect-square w-full -mt-3 fill-slate-800" />
  ),
  facebook: <Facebook className="aspect-square w-full -mt-2 fill-[#4064AD] " />,
  mixcloud: <MixCloud className="aspect-square w-full -mt-2 fill-[#000]" />,
  soundcloud: (
    <SoundCloud className="aspect-square w-full -mt-2 fill-[#FF5602] " />
  ),
  twitch: <Twitch className="aspect-square w-full -mt-2 fill-[#A96FFF]" />,
  vimeo: <Vimeo className="aspect-square w-full -mt-2 fill-[#15D5FF]" />,
  wistia: <Wistia className="aspect-square w-full -mt-2 fill-[#1D64EF]" />,
  youtube: (
    <YouTube className="aspect-square w-full -mt-2 p-0 fill-[#FF0000]" />
  ),
  music: <YouTube className="aspect-square w-full -mt-2 fill-[#FF0000]" />,
  audio: <Audio3 className="w-full" />,
  // audio: <Audio3 className="w-full mr-2 aspect-auto text-[#9747FF]" />,
  video: <Video className="aspect-square w-full -mt-2 text-[#DD2025] " />,
  tunein: <Tunein className="aspect-square w-full -mt-2 fill-slate-800" />,
  bbc: <BBC className="aspect-square w-full -mt-2 fill-slate-800" />,
  spreaker: <Spreaker className="aspect-square w-full -mt-2 fill-yellow-400" />,
  file: <File width={40} height={40} className="text-[#3090FB]" />,
};
