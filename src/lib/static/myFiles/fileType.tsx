import {
  BBC,
  Facebook,
  File2,
  MixCloud,
  SoundCloud,
  Tunein,
  Twitch,
  // FilesCartoon,
  Unknown,
  Video,
  Video2,
  // GenericFileIcon,
  YouTube,
  YouTubeCartoon,
} from '@/assets/icons';
import Audio3 from '@/assets/icons/Audio3';

const audioFile = ['audio'];
const videoFile = ['video'];
// const textFile = ['file'];
const youtubeFile = ['youtube'];
const facebookFile = ['facebook'];
const tuneinFile = ['tunein'];
const mixcloudFile = ['mixcloud'];
const soundcloudFile = ['soundcloud'];
const bbcFile = ['bbc'];
const twitchFile = ['twitch'];

// non pdf file
export const videoFiles = [
  'audio',
  'video',
  // ...textFile,
  ...facebookFile,
  ...youtubeFile,
  ...tuneinFile,
  ...mixcloudFile,
  ...soundcloudFile,
  ...bbcFile,
  ...twitchFile,
];

export const getFileTypeIcon = (type: string) => {
  if (!videoFiles.includes(type)) return <File2 className="w-full" />;

  // if (textFile.includes(type))
  //   return <FilesCartoon className="w-full aspect-auto" />;

  if (youtubeFile.includes(type))
    return <YouTubeCartoon className="w-full aspect-auto" />;

  if (twitchFile.includes(type))
    return <Twitch className="w-full aspect-auto fill-[#A96FFF]" />;

  if (bbcFile.includes(type))
    return <BBC className="w-full aspect-auto fill-slate-800" />;

  if (soundcloudFile.includes(type))
    return <SoundCloud className="w-full aspect-auto fill-[#FF5602] " />;

  if (mixcloudFile.includes(type))
    return <MixCloud className="w-full aspect-auto fill-[#000]" />;

  if (facebookFile.includes(type))
    return <Facebook className="w-full aspect-square fill-[#4064AD] " />;

  if (tuneinFile.includes(type))
    return <Tunein className="w-full aspect-square fill-slate-800" />;

  if (audioFile.includes(type))
    // return <FileAudio className="w-full aspect-auto text-[#9747FF]" />;
    return <Audio3 className="w-full" />;

  if (videoFile.includes(type))
    return <Video2 className="w-full aspect-auto" />;

  return <Unknown className="w-full aspect-auto fill-slate-900" />;
};

export const getFileTypeIconForAttachment = (type: string) => {
  if (!videoFiles.includes(type)) return <File2 className="w-full" />;

  // if (textFile.includes(type))
  //   return <FilesCartoon className="w-full aspect-auto" />;

  if (youtubeFile.includes(type))
    return <YouTube className="w-full aspect-square" />;

  if (audioFile.includes(type)) return <Audio3 className="w-full" />;

  if (videoFile.includes(type))
    return <Video className="aspect-square w-full text-[#5000FF] " />;

  return <Unknown className="w-full aspect-auto fill-slate-900" />;
};
