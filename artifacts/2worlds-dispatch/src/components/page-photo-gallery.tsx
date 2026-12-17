export type PagePhoto = {
  src: string;
  alt: string;
};

export function PagePhotoGallery({
  label,
  photos,
  compact = false,
}: {
  label: string;
  photos: PagePhoto[];
  compact?: boolean;
}) {
  return (
    <section
      className={`page-photo-gallery${compact ? ' page-photo-gallery-compact' : ''}`}
      aria-label={label}
    >
      <div className="wrap page-photo-grid">
        {photos.map((photo) => (
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
    </section>
  );
}
