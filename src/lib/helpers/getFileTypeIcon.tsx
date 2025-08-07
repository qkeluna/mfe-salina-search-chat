import Icon from '@/assets/icons/Icon';
import { supportedFormats } from '../constants';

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

export const getFileTypeIcon = (file: File) => {
  const fileName = file.name.toLowerCase();
  if (fileName.endsWith('.pdf'))
    return <Icon.File color="#3090FB" width={40} height={40} />;
  if (fileName.endsWith('.mp3') || fileName.endsWith('.wav'))
    return <Icon.Audio3 className="h-10 w-10 text-orange-500" />;
  if (fileName.match(/\.(mp4|mov)$/))
    return <Icon.Playlist width={40} height={38} color="#E05044" />;
  if (fileName.match(/\.(doc|docx|txt)$/))
    return <Icon.File color="#3090FB" width={40} height={40} />;
  return <Icon.File color="#3090FB" width={40} height={40} />; // Default icon for unknown file types
};

export const getFileExtension = (fileName: string): string => {
  const parts = fileName.split('.');
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  return '';
};

export const getFileTypeIcons = (fileName: string) => {
  const extension = getFileExtension(fileName).toLowerCase();
  if (extension === 'pdf')
    return <Icon.File className="text-[#3090FB]" width={40} height={40} />;
  if (extension === 'mp3' || extension === 'wav')
    return <Icon.Audio3 className="h-10 w-10 text-orange-500" />;
  if (supportedFormats.includes(extension))
    return <Icon.Playlist width={40} height={40} color="#E05044" />;
  if (['doc', 'docx', 'txt'].includes(extension))
    return <Icon.File className="text-[#3090FB]" width={40} height={40} />;
  return <Icon.File className="text-[#3090FB]" width={40} height={40} />; // Default icon for unknown file types
};

export const getFileTypeIconForAttachment = (type: string) => {
  if (!videoFiles.includes(type))
    return <Icon.File className="w-full text-[#3090FB]" />;

  // if (textFile.includes(type))
  //   return <FilesCartoon className="w-full aspect-auto" />;

  if (youtubeFile.includes(type)) return <Icon.YouTube className="w-full" />;

  if (audioFile.includes(type)) return <Icon.Audio3 className="w-full" />;

  if (videoFile.includes(type))
    return <Icon.Video className="aspect-square w-full text-[#5000FF]" />;

  return <Icon.Unknown className="aspect-auto w-full fill-slate-900" />;
};
