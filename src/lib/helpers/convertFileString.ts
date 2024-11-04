export const convertMimeToExtension = (mimeType: string) => {
  switch (mimeType) {
    case 'video':
      return 'VIDEO';
      break;
    case 'pdf':
      return 'PDF';
      break;
    case 'application/pdf':
      return 'PDF';
      break;
    case 'application/msword':
      return 'DOC';
      break;
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 'DOCX';
      break;
    case 'application/vnd.ms-powerpoint':
      return 'PPT';
      break;
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return 'PPTX';
      break;
    case 'application/vnd.ms-excel':
      return 'XLS';
      break;
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return 'XLSX';
      break;
    case 'audio/mpeg':
      return 'MP3';
      break;
    case 'text/plain':
      return 'TXT';
      break;
    case 'text/csv':
      return 'CSV';
      break;
    case 'video/mp4':
      return 'MP4';
      break;

    default:
      return mimeType;
      break;
  }
};
