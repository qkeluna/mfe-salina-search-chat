import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Transcoder, TranscoderStatus } from '../viewModel/Transcoder';
import { registerTranscoder, unregisterTranscoder } from './TranscoderRegistry';

/**
 * TranscoderVModel - A class that handles media transcoding using FFmpeg
 * Implements the Transcoder interface for media processing
 *
 *
 * Usage: Goto the UploadTranscoderCard.tsx file and see the usage of the TranscoderVModel class
 */
class TranscoderVModel implements Transcoder {
  /** Indicates whether FFmpeg is successfully loaded */
  public isLoaded: boolean = false;

  /** Worker for checking cross-origin isolation */
  private crossOriginIsolationCheckerWorker;

  /** FFmpeg instance for media processing */
  private ffmpeg = new FFmpeg();

  /** Array of listeners for status changes */
  private statusListeners: ((status: TranscoderStatus) => void)[] = [];

  /** Maximum number of retries for loading FFmpeg */
  private maxRetriesFfmpeg = 10;

  /** Delay between retry attempts in milliseconds */
  private retryDelayFfmpeg = 1000;

  /**
   * Loads FFmpeg core with retry mechanism
   * @param retryCount - Current retry attempt count
   * @param onError - Callback function to execute on final failure
   */
  private loadffmpeg = async ({
    retryCount = 0,
    onError,
  }: {
    retryCount?: number;
    onError?: () => void;
  } = {}) => {
    try {
      await this.ffmpeg.load({
        coreURL: await toBlobURL(`/chats/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`/chats/ffmpeg-core.wasm`, 'application/wasm'),
        workerURL: await toBlobURL(
          `/chats/ffmpeg-core.worker.js`,
          'text/javascript',
        ),
      });
      this.isLoaded = true;
      this.notifyStatus('loaded');
      registerTranscoder(this);
    } catch (error) {
      const currentCount = retryCount + 1;
      console.log(`FFmpeg load error: retry count ${currentCount}`, error);

      if (retryCount < this.maxRetriesFfmpeg - 1) {
        setTimeout(
          () => this.loadffmpeg({ retryCount: currentCount, onError }),
          this.retryDelayFfmpeg,
        );
      } else {
        if (onError) {
          onError();
        }
        console.error('FFmpeg failed to load after multiple attempts.');
        this.notifyStatus('terminated');
      }
    }
  };

  /**
   * Notifies all status listeners about the current status
   * @param status - Current transcoder status
   */
  private notifyStatus(status: TranscoderStatus) {
    this.statusListeners.forEach((listener) => listener(status));

    // Clear listeners if status is terminated
    if (status === 'terminated') {
      this.statusListeners = [];
    }
  }

  /**
   * this constructor is used to create a new instance of the
     transcoderVModel class when the class is called.
   * 
   * @param onError - Optional callback for error handling
   * 
   */
  constructor({ onError }: { onError?: () => void } = {}) {
    this.crossOriginIsolationCheckerWorker = new Worker(
      '/ffmpeg/app.worker.js',
    );
    this.crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
    };

    this.loadffmpeg({ onError });
  }

  /**
   * Sets up logging and progress callbacks
   * @param progress_callback - Callback for progress updates
   * @param message_callback - Callback for log messages
   * @param error_callback - Callback for error messages
   */
  public checkLogs = (
    progress_callback: (count: number) => void,
    message_callback: (text: string) => void,
    error_callback: (error_message: string) => void,
  ) => {
    this.ffmpeg.on('log', ({ message }) => {
      console.log(message);
      const errorParameters = ['Please consider specifying a lower framerate'];

      message_callback(message);

      if (errorParameters.includes(message)) {
        console.log('Error Transcoding');
        error_callback(message);
      }
    });

    this.ffmpeg.on('progress', ({ progress }) => {
      if (progress <= 1) {
        progress_callback(progress);
        console.log('Transcoding progress: ', progress);
      }
    });
  };

  /**
   * Registers a callback for status changes
   * @param callback - Function to call when status changes
   */
  public onStatusChange(callback: (status: TranscoderStatus) => void) {
    if (this.isLoaded) {
      callback('loaded');
    }
    this.statusListeners.push(callback);
  }

  /**
   * Processes a media file by transcoding it to MP3
   * @param file - The file to process
   * @returns Promise that resolves to the processed audio data
   * @throws Error if transcoding fails
   */
  public processMedia = async (file: File) => {
    try {
      const slicedfile = file;
      const blob = new Blob([slicedfile], { type: slicedfile.type });
      const url = URL.createObjectURL(blob);
      await this.ffmpeg.writeFile('input.mp4', await fetchFile(url));
      await this.ffmpeg.exec([
        '-i',
        'input.mp4',
        '-map',
        '0:a:0',
        '-af',
        'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
        '-b:a',
        '64k',
        '-vsync',
        'vfr',
        '-fps_mode',
        'vfr',
        '-vn',
        'output.mp3',
      ]);
      const fileData = await this.ffmpeg.readFile('output.mp3');
      const data = new Uint8Array(fileData as ArrayBuffer);

      return data;
    } catch (err) {
      console.log(err);
      throw new Error('Error transcoding');
    }
  };

  /**
   * Reloads the FFmpeg core
   */
  public reload = async () => {
    await this.loadffmpeg();
  };

  /**
   * Terminates the transcoder instance
   * @param deleteInstance - Whether to clean up the instance
   */
  public terminate = (deleteInstance = true) => {
    this.ffmpeg.terminate();
    this.isLoaded = false;

    if (deleteInstance) {
      this.notifyStatus('terminated');
      unregisterTranscoder(this);
    }
  };
}

export default TranscoderVModel;
