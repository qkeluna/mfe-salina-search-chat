/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';
import { createNoise3D } from 'simplex-noise';
import * as THREE from 'three';

interface AudioVisualizer3DProps {
  isIconOnly?: boolean;
  className?: string;
}

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizer3D = ({
  className,
  isIconOnly = false,
}: AudioVisualizer3DProps) => {
  const {
    videoJSPlayerRef,
    isVideoPlaying,
    resetAudioContext,
    setResetAudioContext,
  } = videoPlayerStore([
    'videoJSPlayerRef',
    'isVideoPlaying',
    'resetAudioContext',
    'setResetAudioContext',
  ]);

  const [isInitialized, setIsInitialized] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();

  // Three.js refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const originalVerticesRef = useRef<THREE.Vector3[]>([]);

  const fractionate = (val: number, minVal: number, maxVal: number): number => {
    return (val - minVal) / (maxVal - minVal);
  };

  const modulate = (
    val: number,
    minVal: number,
    maxVal: number,
    outMin: number,
    outMax: number,
  ): number => {
    const fr = fractionate(val, minVal, maxVal);
    const delta = outMax - outMin;
    return outMin + fr * delta;
  };

  const max = (arr: Uint8Array): number => {
    return Math.max(...Array.from(arr));
  };

  const avg = (arr: Uint8Array): number => {
    const sum = Array.from(arr).reduce((acc, val) => acc + val, 0);
    return sum / arr.length;
  };

  // Create the 3D noise function using SimplexNoise
  const noise3D = createNoise3D();

  const makeRoughBall = (mesh: THREE.Mesh, bassFr: number, treFr: number) => {
    if (!mesh.geometry.isBufferGeometry) return;

    const geometry = mesh.geometry as THREE.BufferGeometry;
    const positionAttribute = geometry.getAttribute('position');

    if (!positionAttribute) return;

    const positions = positionAttribute.array as Float32Array;
    const originalVertices = originalVerticesRef.current;

    for (let i = 0; i < originalVertices.length; i += 1) {
      const originalVertex = originalVertices[i];
      const vertex = originalVertex.clone();

      const offset = 20; // mesh.geometry.parameters.radius equivalent
      const amp = 8; // modify amp for more intense morphing
      const time = window.performance.now();
      const rf = 0.00005; // modify rf for faster morgping

      vertex.normalize();

      // modify the vertex x y z multiplier for more intense distort
      const distance =
        offset +
        bassFr +
        noise3D(
          vertex.x + time * rf * 8,
          vertex.y + time * rf * 9,
          vertex.z + time * rf * 10,
        ) *
          amp *
          treFr;

      vertex.multiplyScalar(distance);

      positions[i * 3] = vertex.x;
      positions[i * 3 + 1] = vertex.y;
      positions[i * 3 + 2] = vertex.z;
    }

    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  const initializeThreeJS = () => {
    if (!canvasRef.current || sceneRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || canvas.clientWidth;
    const height = rect.height || canvas.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera with dynamic aspect ratio
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = isIconOnly ? 50 : 100;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // transparent bg
    rendererRef.current = renderer;

    const geometry = new THREE.IcosahedronGeometry(20, 4);
    const material = new THREE.MeshBasicMaterial({
      color: '#E05044',
      wireframe: true,
    });
    const sphere = new THREE.Mesh(geometry, material);

    // Store original vertices for morphing
    const positionAttribute = geometry.getAttribute('position');
    const positions = positionAttribute.array as Float32Array;
    const originalVertices: THREE.Vector3[] = [];

    for (let i = 0; i < positions.length; i += 3) {
      originalVertices.push(
        new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]),
      );
    }
    originalVerticesRef.current = originalVertices;

    sphereRef.current = sphere;
    scene.add(sphere);

    // Lighting
    const light = new THREE.DirectionalLight('#ffffff', 0.8);
    light.position.set(0, 50, 100);
    scene.add(light);

    // handles window resize
    const handleResize = () => {
      if (!canvasRef.current || !camera || !renderer) return;

      const currentCanvas = canvasRef.current;
      const currentRect = currentCanvas.getBoundingClientRect();
      const currentWidth = currentRect.width || currentCanvas.clientWidth;
      const currentHeight = currentRect.height || currentCanvas.clientHeight;

      camera.aspect = currentWidth / currentHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentWidth, currentHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
    };

    window.addEventListener('resize', handleResize);

    // Use ResizeObserver for more reliable container size tracking
    let resizeObserver: ResizeObserver;
    if (canvasRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(canvasRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  };

  // renders the scene without any animation or morphing
  // this is used to render the scene when the video is paused
  const renderStatic = () => {
    if (
      !sphereRef.current ||
      !rendererRef.current ||
      !sceneRef.current ||
      !cameraRef.current
    )
      return;

    rendererRef.current.render(sceneRef.current, cameraRef.current);
  };

  const render3D = () => {
    if (
      !analyserRef.current ||
      !dataArrayRef.current ||
      !sphereRef.current ||
      !rendererRef.current ||
      !sceneRef.current ||
      !cameraRef.current
    )
      return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    analyserRef.current.getByteFrequencyData(dataArrayRef.current as any);

    const dataArray = dataArrayRef.current;
    const lowerHalfArray = dataArray.slice(
      0,
      Math.floor(dataArray.length / 2) - 1,
    );
    const upperHalfArray = dataArray.slice(
      Math.floor(dataArray.length / 2) - 1,
      dataArray.length - 1,
    );

    const lowerMax = max(lowerHalfArray);
    const upperAvg = avg(upperHalfArray);

    const lowerMaxFr = lowerMax / lowerHalfArray.length;
    const upperAvgFr = upperAvg / upperHalfArray.length;

    // rotates the sphere
    sphereRef.current.rotation.x += 0.001;
    sphereRef.current.rotation.y += 0.003;
    sphereRef.current.rotation.z += 0.005;

    // Apply the morphing using enhanced modulation for more intense distortion
    makeRoughBall(
      sphereRef.current,
      modulate(lowerMaxFr ** 0.6, 0, 1, 0, 15), // Increased from 8 to 15, changed exponent from 0.8 to 0.6 for more sensitivity
      modulate(upperAvgFr, 0, 1, 0, 8), // Increased from 4 to 8
    );

    rendererRef.current.render(sceneRef.current, cameraRef.current);

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(render3D);
    }
  };

  const initializeAudioAnalysis = () => {
    if (!videoJSPlayerRef?.el()?.querySelector('audio, video') || isInitialized)
      return;

    try {
      const mediaElement = videoJSPlayerRef
        .el()
        .querySelector('audio, video') as HTMLMediaElement;

      // Check if we need to create a new global context or reuse existing one
      if (
        !globalAudioContext ||
        globalAudioContext.state === 'closed' ||
        globalMediaElement !== mediaElement
      ) {
        globalAudioContext = new (window.AudioContext ||
          (window as any).webkitAudioContext)();

        // Create new source only if media element changed
        if (globalMediaElement !== mediaElement) {
          globalAudioSource =
            globalAudioContext.createMediaElementSource(mediaElement);
          globalMediaElement = mediaElement;

          globalAudioSource.connect(globalAudioContext.destination);
        }
      }

      // Use the global context and source
      audioContextRef.current = globalAudioContext;
      sourceRef.current = globalAudioSource;

      // Create a new analyser for this instance
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 512;
      analyserRef.current.smoothingTimeConstant = 0.8;

      // Connect source to analyser
      if (sourceRef.current && analyserRef.current) {
        sourceRef.current.connect(analyserRef.current);
      }

      // Initialize data array
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      setIsInitialized(true);

      // renders static blob if not playing, or start animation if playing
      if (isVideoPlaying) {
        render3D();
      } else {
        renderStatic();
      }
    } catch (error) {
      // silently continue
    }
  };

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch (error) {
        // continue cleanup
      }
    }

    if (rendererRef.current) {
      rendererRef.current.dispose();
      rendererRef.current = null;
    }

    if (sphereRef.current) {
      if (sphereRef.current.geometry) {
        sphereRef.current.geometry.dispose();
      }
      if (sphereRef.current.material) {
        if (Array.isArray(sphereRef.current.material)) {
          sphereRef.current.material.forEach((mat) => mat.dispose());
        } else {
          sphereRef.current.material.dispose();
        }
      }
      sphereRef.current = null;
    }

    sceneRef.current = null;
    cameraRef.current = null;
    originalVerticesRef.current = [];

    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    dataArrayRef.current = undefined;
    setIsInitialized(false);
  };

  // Initialize Three.js scene
  useEffect(() => {
    const cleanupThreeJS = initializeThreeJS();

    // Render static blob immediately when Three.js scene is ready
    const timer = setTimeout(() => {
      if (sceneRef.current && sphereRef.current) {
        // Always render static for isIconOnly mode, or when video is not playing
        if (isIconOnly || !isVideoPlaying) {
          renderStatic();
        }
      }
    }, 100);

    return () => {
      if (cleanupThreeJS) cleanupThreeJS();
      clearTimeout(timer);
    };
  }, [isIconOnly]);

  // Initialize audio analysis when player is ready
  useEffect(() => {
    if (videoJSPlayerRef && !isInitialized && sceneRef.current && !isIconOnly) {
      const timer = setTimeout(() => {
        initializeAudioAnalysis();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [videoJSPlayerRef, isInitialized, isIconOnly]);

  // Handle play/pause state changes
  useEffect(() => {
    // Skip audio-driven rendering if isIconOnly is true
    if (isIconOnly) {
      // For icon-only mode, just render static
      if (sceneRef.current && sphereRef.current) {
        renderStatic();
      }
      return;
    }

    if (isVideoPlaying && isInitialized && analyserRef.current) {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      render3D();
    } else if (!isVideoPlaying && isInitialized && sceneRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      renderStatic();
    }
  }, [isVideoPlaying, isInitialized, isIconOnly]);

  // Handle audio context reset when entering/exiting PiP
  useEffect(() => {
    if (resetAudioContext && !isIconOnly) {
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (error) {
          // continue cleanup
        }
      }

      analyserRef.current = null;
      setIsInitialized(false);
      setResetAudioContext(false);

      const timer = setTimeout(() => {
        if (videoJSPlayerRef && sceneRef.current) {
          initializeAudioAnalysis();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [resetAudioContext, isIconOnly]);

  // Handle tab visibility changes to restart animation
  useEffect(() => {
    // Skip if isIconOnly mode
    if (isIconOnly) return;

    const handleVisibilityChange = () => {
      if (
        !document.hidden &&
        isVideoPlaying &&
        isInitialized &&
        analyserRef.current
      ) {
        if (audioContextRef.current?.state === 'suspended') {
          audioContextRef.current.resume();
        }

        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        render3D();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isVideoPlaying, isInitialized, isIconOnly]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, []);

  return (
    <div
      className={cn(
        'pointer-events-none relative flex h-full w-full items-center justify-center',
        className,
      )}
    >
      <canvas ref={canvasRef} className="h-full w-full object-contain" />
    </div>
  );
};

export default AudioVisualizer3D;
