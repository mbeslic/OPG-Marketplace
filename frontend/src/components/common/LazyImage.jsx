import { useState, useEffect, useRef } from 'react';

/**
 * LazyImage - Optimized image component with lazy loading
 *
 * Features:
 * - Native lazy loading with loading="lazy"
 * - Intersection Observer fallback for older browsers
 * - Placeholder while loading
 * - Fade-in animation on load
 * - Error handling with fallback image
 *
 * @param {string} src - Image source URL
 * @param {string} alt - Alt text for accessibility
 * @param {string} placeholder - Placeholder image or color
 * @param {object} style - Custom styles
 * @param {string} className - Custom CSS class
 */
function LazyImage({
  src,
  alt = '',
  placeholder = '#e0e0e0',
  style = {},
  className = '',
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    // Use Intersection Observer for lazy loading in older browsers
    if (!('loading' in HTMLImageElement.prototype)) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsInView(true);
              observer.disconnect();
            }
          });
        },
        {
          rootMargin: '50px', // Start loading 50px before image enters viewport
        }
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    } else {
      // Modern browsers support native lazy loading
      setIsInView(true);
    }
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(true); // Show fallback immediately
  };

  // Fallback image for errors
  const fallbackSrc = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f0f0f0" width="200" height="200"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not found%3C/text%3E%3C/svg%3E';

  const imageStyle = {
    ...style,
    opacity: isLoaded ? 1 : 0,
    transition: 'opacity 0.3s ease-in-out',
    backgroundColor: placeholder,
  };

  return (
    <div ref={imgRef} style={{ position: 'relative', ...style }}>
      {!isLoaded && (
        <div
          style={{
            ...imageStyle,
            opacity: 1,
            backgroundColor: placeholder,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Loading skeleton */}
        </div>
      )}
      {(isInView || 'loading' in HTMLImageElement.prototype) && (
        <img
          src={hasError ? fallbackSrc : src}
          alt={alt}
          loading="lazy" // Native lazy loading
          onLoad={handleLoad}
          onError={handleError}
          style={imageStyle}
          className={className}
          {...props}
        />
      )}
    </div>
  );
}

export default LazyImage;
