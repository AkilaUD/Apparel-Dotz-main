import { useState, type ImgHTMLAttributes } from 'react';
import { motion } from 'framer-motion';

interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  alt: string;
  placeholder?: 'blur' | 'color' | 'none';
  blurDataURL?: string;
  aspectRatio?: string;
  className?: string;
  priority?: boolean;
  fill?: boolean;
}

export function Image({
  src,
  alt,
  placeholder = 'blur',
  blurDataURL,
  aspectRatio = '4/3',
  className = '',
  priority = false,
  fill = false,
  ...props
}: ImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(priority);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  const ratioStyles = aspectRatio ? { aspectRatio } : {};

  if (hasError || (!src && placeholder !== 'none')) {
    return (
      <div
        className={`
          relative overflow-hidden bg-[var(--color-pearl)] flex items-center justify-center
          ${className}
        `}
        style={ratioStyles}
      >
        <span className="text-[var(--color-warm-gray)] font-display text-4xl" aria-hidden="true">
          {alt.slice(0, 1).toUpperCase()}
        </span>
      </div>
    );
  }

  if (!isInView && !priority) {
    return (
      <div
        className={`relative overflow-hidden bg-[var(--color-pearl)] ${className}`}
        style={ratioStyles}
        onClick={() => setIsInView(true)}
      >
        <div className="skeleton absolute inset-0" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`} style={ratioStyles}>
      {!isLoaded && placeholder === 'blur' && blurDataURL && (
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("${blurDataURL}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(20px)',
            transform: 'scale(1.1)',
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: isLoaded ? 0 : 1 }}
          transition={{ duration: 0.4 }}
          aria-hidden="true"
        />
      )}
      {!isLoaded && placeholder === 'color' && (
        <motion.div
          className="absolute inset-0 skeleton"
          initial={{ opacity: 1 }}
          animate={{ opacity: isLoaded ? 0 : 1 }}
          transition={{ duration: 0.4 }}
          aria-hidden="true"
        />
      )}
      <img
        ref={(el) => {
          if (el && !isInView && !priority) {
            const observer = new IntersectionObserver(
              ([entry]) => {
                if (entry.isIntersecting) {
                  setIsInView(true);
                  observer.disconnect();
                }
              },
              { rootMargin: '100px' },
            );
            observer.observe(el);
          }
        }}
        src={src!}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={handleLoad}
        onError={handleError}
        className={`
          w-full h-full object-cover transition-opacity duration-[var(--duration-slow)]
          ${isLoaded ? 'opacity-100' : 'opacity-0'}
        `}
        {...props}
      />
    </div>
  );
}

interface PictureProps {
  srcSet: { src: string; width: number }[];
  alt: string;
  sizes?: string;
  aspectRatio?: string;
  className?: string;
  priority?: boolean;
}

export function Picture({
  srcSet,
  alt,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  aspectRatio = '4/3',
  className = '',
  priority = false,
}: PictureProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio }}>
      {!isLoaded && (
        <div className="absolute inset-0 skeleton" aria-hidden="true" />
      )}
      <picture>
        {srcSet.map(({ src, width }) => (
          <source key={width} srcSet={src} media={`(max-width: ${width}px)`} />
        ))}
        <img
          src={srcSet[srcSet.length - 1].src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          sizes={sizes}
          onLoad={() => setIsLoaded(true)}
          className={`
            w-full h-full object-cover transition-opacity duration-[var(--duration-slow)]
            ${isLoaded ? 'opacity-100' : 'opacity-0'}
          `}
        />
      </picture>
    </div>
  );
}