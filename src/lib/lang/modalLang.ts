export const modalLang = {
  uploadVideo: {
    heading: 'Upload video',
    subHeading: 'We support most languages and video formats',
    subSubHeading:
      'Please note that you can only upload 1 file or 1 link at this time. Salina supports links from YouTube, SoundCloud, Wistia, Mixcloud, and Dailymotion.',
    uploadVid: 'Upload',
    placeholder: 'Paste Video link',
    validVids:
      'AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV, WAV, WEBM, WMV ',
    err: {
      link: {
        duration:
          'Please ensure that the video duration is a minimum of 30 seconds or longer. ',
        url: `The link you provided isn't currently supported, but we'll be adding it later.`,
        // url: 'You entered an invalid link.',
        limit: 'You have reached the maximum number of links allowed.',
        exist: 'Link already exist.',
      },
      upload: {
        exist: 'Duplicate files are not accepted.',
        limit: 'You have reached the maximum number of uploads allowed.',
        fileType: 'Invalid file type',
        duration: 'Files with a duration below 30 seconds are not accepted.',
      },
    },
    btn: 'Upload',
    validating: 'Validating',
  },

  uploadFiles: {
    heading: 'Upload file',
    validFiles: 'PDF, DOCX, XLSX, PPTX, TXT',
    subHeading:
      'Please note that you can only upload one file this time. Salina supports multiple file formats.',
    subSubHeading:
      'Please note that you can only upload a maximum of 10 files/videos or 10 YouTube links\n (YouTube, Twitch, Facebook, Souncloud, Wistia, Mixcloud, Dailymotion) at this time',
  },
};
