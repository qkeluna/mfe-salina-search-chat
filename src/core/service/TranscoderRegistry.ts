// TranscoderRegistry.ts
import { Transcoder } from '../viewModel/Transcoder';

const transcoderInstances = new Set<Transcoder>();

export const registerTranscoder = (instance: Transcoder) => {
  transcoderInstances.add(instance);
};

export const unregisterTranscoder = (instance: Transcoder) => {
  transcoderInstances.delete(instance);
};

export const terminateAllActiveTranscoder = () => {
  if (transcoderInstances.size === 0) return;
  transcoderInstances.forEach((instance) => instance.terminate());
  transcoderInstances.clear();
};
