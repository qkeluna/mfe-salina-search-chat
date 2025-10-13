import Icon from '@/assets/icons/Icon';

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

export const worknoteFiles = ['worknote'];

export const getFileTypeIcon = (type: string) => {
  if (!videoFiles.includes(type)) return <Icon.File2 className="w-full" />;

  // if (textFile.includes(type))
  //   return <FilesCartoon className="w-full aspect-auto" />;

  if (youtubeFile.includes(type))
    return <Icon.YouTubeCartoon className="aspect-auto w-full" />;

  if (twitchFile.includes(type))
    return <Icon.Twitch className="aspect-auto w-full fill-[#A96FFF]" />;

  if (bbcFile.includes(type))
    return <Icon.BBC className="aspect-auto w-full fill-slate-800" />;

  if (soundcloudFile.includes(type))
    return <Icon.SoundCloud className="aspect-auto w-full fill-[#FF5602]" />;

  if (mixcloudFile.includes(type))
    return <Icon.MixCloud className="aspect-auto w-full fill-[#000]" />;

  if (facebookFile.includes(type))
    return <Icon.Facebook className="aspect-square w-full fill-[#4064AD]" />;

  if (tuneinFile.includes(type))
    return <Icon.Tunein className="aspect-square w-full fill-slate-800" />;

  if (audioFile.includes(type))
    // return <FileAudio className="w-full aspect-auto text-[#9747FF]" />;
    return <Icon.Audio3 className="w-full" />;

  if (videoFile.includes(type))
    return <Icon.Video2 className="aspect-auto w-full" />;

  return <Icon.Unknown className="aspect-auto w-full fill-slate-900" />;
};

export const getFileTypeIconForAttachment = (type: string) => {
  if (!videoFiles.includes(type)) return <Icon.File2 className="w-full" />;

  // if (textFile.includes(type))
  //   return <FilesCartoon className="w-full aspect-auto" />;

  if (youtubeFile.includes(type))
    return <Icon.YouTube className="aspect-square w-full" />;

  if (audioFile.includes(type)) return <Icon.Audio3 className="w-full" />;

  if (videoFile.includes(type))
    return <Icon.Video className="aspect-square w-full text-[#5000FF]" />;

  return <Icon.Unknown className="aspect-auto w-full fill-slate-900" />;
};
