import { cn } from '@/lib/utils';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import * as THREE from 'three';

interface AudioVisualizer3DIconProps {
  className?: string;
}

const AudioVisualizer3DIcon = ({ className }: AudioVisualizer3DIconProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    geometry: THREE.IcosahedronGeometry;
    material: THREE.MeshBasicMaterial;
    sphere: THREE.Mesh;
    light: THREE.DirectionalLight;
    canvas: HTMLCanvasElement;
  } | null>(null);

  const [isInitialized, setIsInitialized] = useState(false);

  // Use intersection observer to only render when visible
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.1,
    triggerOnce: false,
    rootMargin: '50px',
  });

  const initializeThreeJS = useCallback(() => {
    const container = containerRef.current;
    if (!container || isInitialized) return;

    try {
      // Get dimensions
      const width = container.clientWidth || 100;
      const height = container.clientHeight || 100;

      // Scene
      const scene = new THREE.Scene();

      // Camera
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      camera.position.z = 50;

      // Renderer with optimized settings
      const canvas = document.createElement('canvas');
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false, // for better performance
        alpha: true,
        powerPreference: 'low-power', // for better battery life
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // for performance
      renderer.setClearColor(0x000000, 0);

      // Append canvas to container
      container.appendChild(canvas);

      // Create wireframe sphere with original complexity
      const geometry = new THREE.IcosahedronGeometry(20, 4);
      const material = new THREE.MeshBasicMaterial({
        color: '#E05044',
        wireframe: true,
      });
      const sphere = new THREE.Mesh(geometry, material);
      scene.add(sphere);

      // Basic lighting
      const light = new THREE.DirectionalLight('#ffffff', 0.8);
      light.position.set(0, 50, 100);
      scene.add(light);

      // Store references for cleanup
      sceneRef.current = {
        scene,
        camera,
        renderer,
        geometry,
        material,
        sphere,
        light,
        canvas,
      };

      // Initial render with fade-in animation
      renderer.render(scene, camera);

      // Add fade-in effect to canvas
      canvas.style.opacity = '0';
      canvas.style.transition = 'opacity 0.3s ease-in-out';

      // Trigger fade-in after a brief delay
      setTimeout(() => {
        canvas.style.opacity = '1';
      }, 50);

      setIsInitialized(true);
    } catch (error) {
      console.warn('Failed to initialize AudioVisualizer3DIcon:', error);
    }
  }, [isInitialized]);

  const cleanup = useCallback(() => {
    const sceneData = sceneRef.current;
    if (!sceneData) return;

    const container = containerRef.current;

    try {
      if (container && container.contains(sceneData.canvas)) {
        container.removeChild(sceneData.canvas);
      }

      sceneData.renderer.dispose();
      sceneData.geometry.dispose();
      sceneData.material.dispose();

      sceneRef.current = null;
      setIsInitialized(false);
    } catch (error) {
      console.warn('Error during AudioVisualizer3DIcon cleanup:', error);
    }
  }, []);

  // Initialize when component comes into view
  useEffect(() => {
    if (inView && !isInitialized) {
      const timer = setTimeout(initializeThreeJS, 100);
      return () => clearTimeout(timer);
    }
    if (!inView && isInitialized) {
      cleanup();
    }
    return undefined;
  }, [inView, isInitialized, initializeThreeJS, cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      if (containerRef.current !== node) {
        (
          containerRef as React.MutableRefObject<HTMLDivElement | null>
        ).current = node;
      }
      inViewRef(node);
    },
    [inViewRef],
  );

  return (
    <div
      ref={setRefs}
      className={cn(
        'pointer-events-none relative flex h-full w-full items-center justify-center',
        className,
      )}
    />
  );
};

export default AudioVisualizer3DIcon;
