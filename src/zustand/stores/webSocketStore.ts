import { create } from 'zustand';

interface Socket {
  isOngoing: boolean;
}

interface Events {
  socket: Socket;
  setSocket: (socket: Socket) => void;
  chatSocket?: WebSocket;
  setChatSocket: (value: WebSocket) => void;
  stop: boolean;
  setStop: (value: boolean) => void;
}

export const useWebsocketStore = create<Events>((set) => ({
  socket: {
    isOngoing: false,
  },
  setSocket: (socket) =>
    set((state) => ({
      ...state,
      socket: { ...socket, isOngoing: socket.isOngoing },
    })),
  chatSocket: undefined,
  setChatSocket: (value: WebSocket) => set({ chatSocket: value }),
  stop: false,
  setStop: (value: boolean) => set({ stop: value }),
}));
