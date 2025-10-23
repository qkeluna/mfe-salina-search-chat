import { modalLang } from '@/lib/lang/modalLang';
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

      if (retryCount < this.maxRetriesFfmpeg - 1) {
        setTimeout(
          () => this.loadffmpeg({ retryCount: currentCount, onError }),
          this.retryDelayFfmpeg,
        );
      } else {
        if (onError) {
          onError();
        }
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
      console.warn({ crossOriginIsolated: event.data });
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
      const errorParameters = ['Please consider specifying a lower framerate'];

      message_callback(message);

      if (errorParameters.includes(message)) {
        error_callback(message);
      }
    });

    this.ffmpeg.on('progress', ({ progress }) => {
      if (progress <= 1) {
        progress_callback(progress);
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
    let inputFileName = '';
    let url = '';

    try {
      // Validate file first
      if (!file || file.size === 0) {
        throw new Error('INVALID_FILE');
      }

      const slicedfile = file;
      const blob = new Blob([slicedfile], { type: slicedfile.type });
      url = URL.createObjectURL(blob);

      // Determine input file name based on file type
      const fileName = file.name.toLowerCase();
      inputFileName = 'input.mp4'; // Default

      if (
        fileName.includes('.mp3') ||
        fileName.includes('.wav') ||
        fileName.includes('.aac') ||
        fileName.includes('.flac')
      ) {
        inputFileName = `input.${fileName.split('.').pop()}`;
      } else if (fileName.includes('.webm')) {
        inputFileName = 'input.webm';
      } else if (fileName.includes('.mov')) {
        inputFileName = 'input.mov';
      } else if (fileName.includes('.avi')) {
        inputFileName = 'input.avi';
      }

      await this.ffmpeg.writeFile(inputFileName, await fetchFile(url));

      try {
        await this.ffmpeg.exec([
          '-i',
          inputFileName,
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
      } catch (transcodeError) {
        const errorMsg =
          transcodeError instanceof Error ? transcodeError.message : '';

        // Check for specific audio-related errors
        if (
          errorMsg.includes('matches no streams') ||
          errorMsg.includes('does not contain any stream') ||
          errorMsg.includes("Stream map '0:a:0' matches no streams")
        ) {
          throw new Error('NO_AUDIO_STREAM');
        }

        throw new Error('TRANSCODING_FAILED');
      }

      // Read the output file
      const fileData = await this.ffmpeg.readFile('output.mp3');
      const data = new Uint8Array(fileData as unknown as ArrayBuffer);

      if (data.length === 0) {
        throw new Error('NO_AUDIO_OUTPUT');
      }

      return data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '';

      // Handle specific errors
      if (errorMsg === 'INVALID_FILE') {
        throw new Error('The uploaded file is invalid or corrupted.');
      }

      if (errorMsg === 'NO_AUDIO_STREAM') {
        throw new Error(
          'This file has no audio track. Please upload a file with audio for transcription.',
        );
      }

      if (errorMsg === 'NO_AUDIO_OUTPUT') {
        throw new Error(
          'Failed to extract audio from this file. The audio track may be corrupted.',
        );
      }

      if (errorMsg === 'TRANSCODING_FAILED') {
        throw new Error(
          'Audio processing failed. The file may have an unsupported audio format.',
        );
      }

      if (
        errorMsg.includes('matches no streams') ||
        errorMsg.includes('Stream map')
      ) {
        throw new Error(
          'This file has no audio track. Please upload a file with audio for transcription.',
        );
      }

      throw new Error(
        'Failed to process audio from this file. Please try a different file.',
      );
    } finally {
      // Always clean up the URL
      if (url) {
        URL.revokeObjectURL(url);
      }
    }
  };

  /**
   * Extracts video duration from a file using FFmpeg
   * @param file - The video file to extract duration from
   * @returns Promise that resolves to duration in seconds
   * @throws Error if extraction fails
   */
  public extractDuration = async (file: File): Promise<number> => {
    let inputFileName = '';
    let durationFound = false;

    try {
      // Determine input file name based on file type
      const fileName = file.name.toLowerCase();
      const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';
      inputFileName = `input.${fileExtension}`;

      // Write file to FFmpeg virtual filesystem
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(file));

      // Capture log messages to extract duration
      let durationInSeconds = 0;

      // Set up log listener to capture duration
      const logHandler = ({ message }: { message: string }) => {
        if (!durationFound) {
          const durationMatch = message.match(
            /Duration:\s*(\d{2}):(\d{2}):(\d{2}\.\d+)/,
          );

          if (durationMatch) {
            const hours = parseInt(durationMatch[1], 10);
            const minutes = parseInt(durationMatch[2], 10);
            const seconds = parseFloat(durationMatch[3]);
            durationInSeconds = hours * 3600 + minutes * 60 + seconds;
            durationFound = true;
          }
        }
      };

      this.ffmpeg.on('log', logHandler);

      try {
        await this.ffmpeg.exec(['-i', inputFileName]);
      } catch {
        // continue
      }

      // Remove the log listener
      this.ffmpeg.off('log', logHandler);

      // Clean up
      try {
        await this.ffmpeg.deleteFile(inputFileName);
      } catch {
        // Ignore cleanup errors
      }

      if (durationInSeconds <= 0 || Number.isNaN(durationInSeconds)) {
        throw new Error('INVALID_DURATION');
      }

      return durationInSeconds;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '';

      if (errorMsg === 'INVALID_DURATION') {
        throw new Error(
          'Could not extract valid duration from video file. The file may be corrupted.',
        );
      }

      throw new Error(
        'Failed to process video metadata. Please try another format.',
      );
    }
  };

  /**
   * Converts video files (.flv, .avi, .wmv) to MP4 format
   * @param file - The video file to convert
   * @param onProgress - Optional callback for conversion progress updates
   * @returns Promise that resolves to the converted video as Uint8Array
   * @throws Error if conversion fails or file format is not supported
   */
  public convertToMp4 = async (
    file: File,
    onProgress?: (progress: number) => void,
  ): Promise<Uint8Array> => {
    let inputFileName = '';
    let url = '';

    try {
      // Validate file first
      if (!file || file.size === 0) {
        throw new Error('INVALID_FILE');
      }

      const fileName = file.name.toLowerCase();
      const supportedFormats = modalLang.uploadVideo.convertFormats;
      const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';

      // Validate that it's a supported format
      if (!supportedFormats.includes(fileExtension)) {
        throw new Error('UNSUPPORTED_FORMAT');
      }

      // Create blob URL for file reading
      const blob = new Blob([file], { type: file.type });
      url = URL.createObjectURL(blob);

      // Determine input file name based on file type
      if (fileName.includes('.flv')) {
        inputFileName = 'input.flv';
      } else if (fileName.includes('.avi')) {
        inputFileName = 'input.avi';
      } else if (fileName.includes('.wmv')) {
        inputFileName = 'input.wmv';
      }

      // Write file to FFmpeg virtual filesystem
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(url));

      // Set up progress listener if callback provided
      let progressHandler: ((event: { progress: number }) => void) | undefined;
      if (onProgress) {
        progressHandler = ({ progress }) => {
          if (progress <= 1) {
            onProgress(progress);
          }
        };
        this.ffmpeg.on('progress', progressHandler);
      }

      try {
        // Convert to MP4 with standard settings
        await this.ffmpeg.exec([
          '-i',
          inputFileName,
          '-vcodec',
          'copy',
          '-acodec',
          'copy',
          'output.mp4',
        ]);
      } catch (conversionError) {
        const errorMsg =
          conversionError instanceof Error ? conversionError.message : '';

        // Check for specific conversion errors
        if (
          errorMsg.includes('Invalid data') ||
          errorMsg.includes('moov atom not found')
        ) {
          throw new Error('CORRUPTED_FILE');
        }

        if (errorMsg.includes('Encoder') || errorMsg.includes('codec')) {
          throw new Error('CODEC_ERROR');
        }

        throw new Error('CONVERSION_FAILED');
      } finally {
        // Remove progress listener if it was added
        if (progressHandler) {
          this.ffmpeg.off('progress', progressHandler);
        }
      }

      // Read the output file
      const fileData = await this.ffmpeg.readFile('output.mp4');
      const data = new Uint8Array(fileData as unknown as ArrayBuffer);

      if (data.length === 0) {
        throw new Error('EMPTY_OUTPUT');
      }

      // Clean up FFmpeg virtual filesystem
      try {
        await this.ffmpeg.deleteFile(inputFileName);
        await this.ffmpeg.deleteFile('output.mp4');
      } catch {
        // Ignore cleanup errors
      }

      return data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '';

      // Handle specific errors with user-friendly messages
      if (errorMsg === 'INVALID_FILE') {
        throw new Error('The uploaded file is invalid or corrupted.');
      }

      if (errorMsg === 'UNSUPPORTED_FORMAT') {
        throw new Error(
          'Unsupported file format. Please upload .flv, .avi, or .wmv files.',
        );
      }

      if (errorMsg === 'CORRUPTED_FILE') {
        throw new Error(
          'The video file appears to be corrupted. Please try another file.',
        );
      }

      if (errorMsg === 'CODEC_ERROR') {
        throw new Error(
          'Video codec error. The file may use an unsupported encoding.',
        );
      }

      if (errorMsg === 'EMPTY_OUTPUT') {
        throw new Error(
          'Conversion produced no output. The video file may be invalid.',
        );
      }

      if (errorMsg === 'CONVERSION_FAILED') {
        throw new Error(
          'Video conversion failed. Please try a different file.',
        );
      }

      // Generic fallback error
      throw new Error(
        'Failed to convert video to MP4. Please try a different file or format.',
      );
    } finally {
      // Always clean up the URL
      if (url) {
        URL.revokeObjectURL(url);
      }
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
