export const UPLOAD_LANG = {
  transcript: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to upload <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  fileUpload: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to upload <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  createChatroom: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to create chatroom for the file{' '}
            <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  getVideoInformation: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to get video information for this file{' '}
            <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  videUpload: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to Upload video file{' '}
            <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  linkUpload: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to upload link <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },

  linkProcess: {
    error: {
      title: 'Something went wrong!',
      description: (response: string) => {
        return (
          <p>
            Unable to process link <span className="font-bold">{response}</span>
          </p>
        );
      },
    },
  },
};
