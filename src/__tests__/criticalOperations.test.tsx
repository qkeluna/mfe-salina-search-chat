/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

describe('Critical Operations Store', () => {
  beforeEach(() => {
    // Clear all operations before each test
    const { clearAll } = useCriticalOperationsStore.getState();
    clearAll();
  });

  it('should add a file upload operation', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-upload-1',
        type: 'file_upload',
        description: 'Uploading test.pdf',
        startedAt: Date.now(),
      });
    });

    expect(result.current.operations).toHaveLength(1);
    expect(result.current.operations[0].type).toBe('file_upload');
    expect(result.current.hasCriticalOperations()).toBe(true);
  });

  it('should add a transcoding operation', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-transcode-1',
        type: 'transcoding',
        description: 'Transcoding video.mp4',
        startedAt: Date.now(),
        processId: 'proc-123',
      });
    });

    expect(result.current.operations).toHaveLength(1);
    expect(result.current.operations[0].type).toBe('transcoding');
    expect(result.current.operations[0].processId).toBe('proc-123');
  });

  it('should add a VAD progress operation', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-vad-1',
        type: 'vad_progress',
        description: 'Processing VAD for audio',
        startedAt: Date.now(),
        processId: 'proc-456',
      });
    });

    expect(result.current.operations).toHaveLength(1);
    expect(result.current.operations[0].type).toBe('vad_progress');
  });

  it('should prevent duplicate operations', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    const operation = {
      id: 'test-upload-1',
      type: 'file_upload' as const,
      description: 'Uploading test.pdf',
      startedAt: Date.now(),
    };

    act(() => {
      result.current.addOperation(operation);
      result.current.addOperation(operation); // Try to add duplicate
    });

    expect(result.current.operations).toHaveLength(1);
  });

  it('should remove an operation by id', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-upload-1',
        type: 'file_upload',
        description: 'Uploading test.pdf',
        startedAt: Date.now(),
      });
    });

    expect(result.current.operations).toHaveLength(1);

    act(() => {
      result.current.removeOperation('test-upload-1');
    });

    expect(result.current.operations).toHaveLength(0);
    expect(result.current.hasCriticalOperations()).toBe(false);
  });

  it('should get operations by type', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'upload-1',
        type: 'file_upload',
        description: 'Uploading file 1',
        startedAt: Date.now(),
      });
      result.current.addOperation({
        id: 'transcode-1',
        type: 'transcoding',
        description: 'Transcoding video',
        startedAt: Date.now(),
      });
      result.current.addOperation({
        id: 'upload-2',
        type: 'file_upload',
        description: 'Uploading file 2',
        startedAt: Date.now(),
      });
    });

    expect(result.current.operations).toHaveLength(3);

    const uploadOps = result.current.getOperationsByType('file_upload');
    expect(uploadOps).toHaveLength(2);

    const transcodeOps = result.current.getOperationsByType('transcoding');
    expect(transcodeOps).toHaveLength(1);
  });

  it('should clear all operations', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'upload-1',
        type: 'file_upload',
        description: 'Uploading file 1',
        startedAt: Date.now(),
      });
      result.current.addOperation({
        id: 'transcode-1',
        type: 'transcoding',
        description: 'Transcoding video',
        startedAt: Date.now(),
      });
    });

    expect(result.current.operations).toHaveLength(2);

    act(() => {
      result.current.clearAll();
    });

    expect(result.current.operations).toHaveLength(0);
    expect(result.current.hasCriticalOperations()).toBe(false);
  });

  it('should handle abort handler callback', async () => {
    const { result } = renderHook(() => useCriticalOperationsStore());
    let abortCalled = false;

    const abortHandler = async () => {
      abortCalled = true;
    };

    act(() => {
      result.current.addOperation({
        id: 'upload-1',
        type: 'file_upload',
        description: 'Uploading file',
        startedAt: Date.now(),
        abortHandler,
      });
    });

    const operation = result.current.operations[0];
    expect(operation.abortHandler).toBeDefined();

    // Call the abort handler
    if (operation.abortHandler) {
      await operation.abortHandler();
    }

    expect(abortCalled).toBe(true);
  });

  // it('should track multiple operations for a video upload flow', () => {
  //   const { result } = renderHook(() => useCriticalOperationsStore());
  //   const processId = 'proc-789';
  //   const uploadId = 'upload-123';

  //   // Simulate video upload flow
  //   act(() => {
  //     // Step 1: File upload operation
  //     result.current.addOperation({
  //       id: `file_upload_${uploadId}_${Date.now()}`,
  //       type: 'file_upload',
  //       description: 'Uploading video.mp4',
  //       startedAt: Date.now(),
  //       processId,
  //       uploadId,
  //     });

  //     // Step 2: Transcoding operation
  //     result.current.addOperation({
  //       id: `transcoding_${processId}`,
  //       type: 'transcoding',
  //       description: 'Transcoding video.mp4',
  //       startedAt: Date.now(),
  //       processId,
  //     });
  //   });

  //   expect(result.current.operations).toHaveLength(2);
  //   expect(result.current.hasCriticalOperations()).toBe(true);

  //   // Simulate transcoding completion
  //   act(() => {
  //     result.current.removeOperation(`transcoding_${processId}`);

  //     // Step 3: VAD progress operation
  //     result.current.addOperation({
  //       id: `vad_progress_${processId}`,
  //       type: 'vad_progress',
  //       description: 'Processing VAD',
  //       startedAt: Date.now(),
  //       processId,
  //     });
  //   });

  //   expect(result.current.operations).toHaveLength(2);
  //   expect(
  //     result.current.operations.some((op) => op.type === 'transcoding'),
  //   ).toBe(false);
  //   expect(
  //     result.current.operations.some((op) => op.type === 'vad_progress'),
  //   ).toBe(true);

  //   // Simulate completion
  //   act(() => {
  //     result.current.removeOperation(`file_upload_${uploadId}_${Date.now()}`);
  //     result.current.removeOperation(`vad_progress_${processId}`);
  //   });

  //   expect(result.current.operations).toHaveLength(1); // One upload operation remains (timestamp makes it unique)
  // });

  it('should handle operation with uploadId and processId', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-op-1',
        type: 'file_upload',
        description: 'Uploading with metadata',
        startedAt: Date.now(),
        processId: 'proc-123',
        uploadId: 'upload-456',
      });
    });

    const operation = result.current.operations[0];
    expect(operation.processId).toBe('proc-123');
    expect(operation.uploadId).toBe('upload-456');
  });

  it('should return false for hasCriticalOperations when empty', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    expect(result.current.hasCriticalOperations()).toBe(false);
  });

  it('should return true for hasCriticalOperations when operations exist', () => {
    const { result } = renderHook(() => useCriticalOperationsStore());

    act(() => {
      result.current.addOperation({
        id: 'test-1',
        type: 'file_upload',
        description: 'Test operation',
        startedAt: Date.now(),
      });
    });

    expect(result.current.hasCriticalOperations()).toBe(true);
  });
});
