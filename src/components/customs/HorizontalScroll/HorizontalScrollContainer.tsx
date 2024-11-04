/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import React, { useState, useRef, MouseEvent, useEffect } from 'react';
import PropTypes from 'prop-types';
import '@/styles/HorizontalScrollContainer.css'; // Create a CSS file for styling
import { carouselTranslateAmount } from '@/lib/constants';
import { Chevron } from '@/assets/icons';
import { useFileStore } from '@/zustand/stores/fileStore';

interface HorizontalScrollContainerProps {
  children: React.ReactNode;
}

const HorizontalScrollContainer: React.FC<HorizontalScrollContainerProps> = ({
  children,
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [startX, setStartX] = useState<number>(0);
  const [scrollLeft, setScrollLeft] = useState<number>(0);
  const [isButtonVisible, setIsButtonVisible] = useState({
    right: false,
    left: false,
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { fileList } = useFileStore();

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setStartX(e.pageX - (scrollContainerRef.current?.offsetLeft || 0));
    setScrollLeft(scrollContainerRef.current?.scrollLeft || 0);

    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.cursor = 'grabbing';
    }

    document.addEventListener(
      'mouseup',
      () => {
        setScrollLeft(scrollContainerRef.current?.scrollLeft || 0);

        setIsDragging(false);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.style.cursor = 'grab';
        }
      },
      { once: true }
    );
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.cursor = 'grab';
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const x = e.pageX - (scrollContainerRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2; // Adjust the multiplier for smoother or faster scrolling
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  const handlePrevMove = () => {
    if (scrollContainerRef.current) {
      const newScrollLeft = scrollLeft - carouselTranslateAmount;
      if (newScrollLeft <= 0) {
        setScrollLeft(0);
        scrollContainerRef.current.scrollTo({
          left: 0,
          behavior: 'smooth', // Smooth scrolling behavior
        });
        return;
      }

      setScrollLeft(newScrollLeft);
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth', // Smooth scrolling behavior
      });
    }
  };

  const handleNextMove = () => {
    if (scrollContainerRef.current) {
      const newScrollLeft = scrollLeft + carouselTranslateAmount;

      const edge = scrollContainerRef.current.scrollWidth;
      const width = scrollContainerRef.current.clientWidth;

      if (newScrollLeft + width >= edge) {
        const lastScroll = edge - width;
        setScrollLeft(lastScroll);
        scrollContainerRef.current.scrollTo({
          left: lastScroll,
          behavior: 'smooth', // Smooth scrolling behavior
        });
        return;
      }

      setScrollLeft(newScrollLeft);
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth', // Smooth scrolling behavior
      });
    }
  };

  useEffect(() => {
    if (scrollContainerRef.current === null) return;
    const observer = new ResizeObserver((entries) => {
      const container = entries[0]?.target;
      setIsButtonVisible(() => ({
        right: scrollLeft + container.clientWidth < container.scrollWidth,
        left: scrollLeft > 0,
      }));
    });

    observer.observe(scrollContainerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [scrollLeft]);

  return (
    <div
      className="horizontal-scroll-container select-none bg-red-500/0 transition-transform"
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      ref={scrollContainerRef}
    >
      {children}
      {/* scrollContainerRef.current &&
        scrollLeft + scrollContainerRef.current.clientWidth <=
          scrollContainerRef.current.scrollWidth */}
      {isButtonVisible.right && fileList.length === 3 && (
        <button
          onClick={handleNextMove}
          type="button"
          className="absolute right-1 translate-x-1/2 bg-white rounded-full z-10 top-[31%] border border-gray -translate-y-1/2"
        >
          <Chevron className="aspect-square w-[2rem] rotate-180" />
        </button>
      )}

      {isButtonVisible.left && (
        <button
          // onClick={handleNextMove}
          onClick={handlePrevMove}
          type="button"
          className="absolute left-1 -translate-x-1/2 bg-white rounded-full z-10 top-[31%] border border-gray -translate-y-1/2"
        >
          <Chevron className="aspect-square w-[2rem]" />
        </button>
      )}
    </div>
  );
};

HorizontalScrollContainer.propTypes = {
  children: PropTypes.node.isRequired,
};

export default HorizontalScrollContainer;
