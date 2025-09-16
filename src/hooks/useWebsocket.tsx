/* eslint-disable import/no-cycle */
/* eslint-disable import/no-extraneous-dependencies */
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import { useState, useEffect } from 'react';
import useWebSocket, { ReadyState } from 'react-use-websocket';
// import useUploadFile from './useUploadFile';

interface Socket {
  dlp: string | null;
}

const useWebSocketHook = () => {
  const { setUploadedDlpPercentage, setCurrentStateInWords } = useUploadStore();
  // const { processLink } = useUploadFile();

  const [id, setId] = useState<any>('');
  const [recon, setRecon] = useState(false);
  const [socketUrl, setSocketUrl] = useState<Socket>({
    dlp: null,
  });
  const { setSocket } = useWebsocketStore();

  // socket for download progress endpoint
  const {
    sendMessage: dlpSend,
    lastJsonMessage: dlpMessage,
    readyState: dlpState,
    lastMessage: dlpString,
  } = useWebSocket(socketUrl.dlp, {
    onMessage: (event) => {
      const jsonMessage = JSON.parse(event.data);

      if (jsonMessage.download_percent) {
        setUploadedDlpPercentage(
          jsonMessage.download_percent > 100 ? 0 : jsonMessage.download_percent,
        );
      }

      if (jsonMessage.stage_description) {
        setCurrentStateInWords(
          jsonMessage.stage_description ||
            'Capturing inspiration from the digital airwaves. 📥',
        );
      }

      // if (
      //   jsonMessage.stage === 'download_finished' ||
      //   jsonMessage.stage === 'done'
      // ) {
      //   console.log('finisted outside call bacl');
      //   processLink();
      // }
    },
    onOpen: () => {
      // set is ongoing true to start the spinning in UI
      setSocket({ isOngoing: true });
    },
    onClose: () => {
      setSocket({ isOngoing: false });
      setSocketUrl({ dlp: null });
    },
    shouldReconnect: () => {
      return recon;
    },
    reconnectAttempts: 10,
    reconnectInterval: (attemptNumber) =>
      Math.min(2 ** attemptNumber * 1000, 10000),
  });

  useEffect(() => {
    // Retrieve stored values from local storage
    const storedSocketUrl = localStorage.getItem('socketUrl');
    const storedId = localStorage.getItem('id');
    const storedRecon = localStorage.getItem('recon');

    // Set the initial state based on the retrieved values
    if (storedSocketUrl) {
      setSocketUrl(JSON.parse(storedSocketUrl));
    }
    if (storedId) {
      setId(JSON.parse(storedId));
    }
    if (storedRecon) {
      setRecon(JSON.parse(storedRecon));
    }

    // Cleanup local storage when the component unmounts
    return () => {
      sessionStorage.removeItem('socketUrl');
      sessionStorage.removeItem('id');
      sessionStorage.removeItem('recon');
    };
  }, []);

  useEffect(() => {
    if (socketUrl && id && recon) return;

    // Store the current state in local storage
    sessionStorage.setItem('socketUrl', JSON.stringify(socketUrl));
    sessionStorage.setItem('id', JSON.stringify(id));
    sessionStorage.setItem('recon', JSON.stringify(recon));
  }, [socketUrl, id, recon]);

  return {
    socketUrl,
    setSocketUrl,
    id,
    setId,
    ReadyState,
    dlpSend,
    dlpMessage,
    dlpState,
    dlpString,
  };
};

export default useWebSocketHook;
