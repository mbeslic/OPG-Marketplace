// Reusable skeleton loader components for loading states

export function SkeletonCard() {
  return (
    <div style={styles.card}>
      <div style={styles.imageContainer}>
        <div style={styles.imageSkeleton}></div>
      </div>
      <div style={styles.content}>
        <div style={{...styles.skeleton, ...styles.title}}></div>
        <div style={{...styles.skeleton, ...styles.subtitle}}></div>
        <div style={{...styles.skeleton, ...styles.description}}></div>
        <div style={styles.footer}>
          <div style={{...styles.skeleton, ...styles.price}}></div>
          <div style={{...styles.skeleton, ...styles.badge}}></div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonProductCard() {
  return (
    <div style={styles.card}>
      <div style={styles.imageContainer}>
        <div style={styles.imageSkeleton}></div>
      </div>
      <div style={styles.content}>
        <div style={{...styles.skeleton, ...styles.title}}></div>
        <div style={{...styles.skeleton, ...styles.subtitle, width: '60%'}}></div>
        <div style={{...styles.skeleton, ...styles.text, width: '80%'}}></div>
        <div style={{...styles.skeleton, ...styles.text, width: '90%'}}></div>
        <div style={{...styles.skeleton, ...styles.text, width: '70%'}}></div>
        <div style={styles.footer}>
          <div style={{...styles.skeleton, ...styles.price}}></div>
          <div style={{...styles.skeleton, ...styles.badge}}></div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div style={styles.grid}>
      {Array(count).fill(0).map((_, index) => (
        <SkeletonProductCard key={index} />
      ))}
    </div>
  );
}

export function SkeletonText({ width = '100%', height = '1rem' }) {
  return (
    <div style={{...styles.skeleton, width, height}}></div>
  );
}

export function SkeletonCircle({ size = '3rem' }) {
  return (
    <div style={{
      ...styles.skeleton,
      width: size,
      height: size,
      borderRadius: '50%',
    }}></div>
  );
}

export function SkeletonButton({ width = '120px', height = '2.5rem' }) {
  return (
    <div style={{
      ...styles.skeleton,
      width,
      height,
      borderRadius: '12px',
    }}></div>
  );
}

export function SkeletonDetailPage() {
  return (
    <div style={styles.detailContainer}>
      {/* Image skeleton */}
      <div style={styles.detailImage}>
        <div style={styles.imageSkeleton}></div>
      </div>

      {/* Content skeleton */}
      <div style={styles.detailContent}>
        <div style={{...styles.skeleton, ...styles.title, marginBottom: '1rem'}}></div>
        <div style={{...styles.skeleton, width: '40%', height: '1.5rem', marginBottom: '2rem'}}></div>

        <div style={{...styles.skeleton, width: '100%', height: '1rem', marginBottom: '0.75rem'}}></div>
        <div style={{...styles.skeleton, width: '100%', height: '1rem', marginBottom: '0.75rem'}}></div>
        <div style={{...styles.skeleton, width: '80%', height: '1rem', marginBottom: '2rem'}}></div>

        <div style={{...styles.skeleton, width: '30%', height: '3rem', borderRadius: '12px'}}></div>
      </div>
    </div>
  );
}

export function SkeletonList({ count = 5 }) {
  return (
    <div style={styles.list}>
      {Array(count).fill(0).map((_, index) => (
        <div key={index} style={styles.listItem}>
          <SkeletonCircle size="3.5rem" />
          <div style={{ flex: 1 }}>
            <div style={{...styles.skeleton, width: '60%', height: '1.2rem', marginBottom: '0.5rem'}}></div>
            <div style={{...styles.skeleton, width: '40%', height: '1rem'}}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

const shimmer = `
  @keyframes shimmer {
    0% {
      background-position: -1000px 0;
    }
    100% {
      background-position: 1000px 0;
    }
  }
`;

const styles = {
  skeleton: {
    backgroundColor: '#e0e0e0',
    background: 'linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%)',
    backgroundSize: '1000px 100%',
    animation: 'shimmer 2s infinite',
    borderRadius: '8px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    border: '2px solid #f0f0f0',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  imageContainer: {
    width: '100%',
    height: '240px',
    overflow: 'hidden',
  },
  imageSkeleton: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    background: 'linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%)',
    backgroundSize: '1000px 100%',
    animation: 'shimmer 2s infinite',
  },
  content: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    flexGrow: 1,
  },
  title: {
    height: '1.4rem',
    width: '80%',
  },
  subtitle: {
    height: '1rem',
    width: '60%',
  },
  description: {
    height: '1rem',
    width: '90%',
  },
  text: {
    height: '1rem',
    marginBottom: '0.5rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1.25rem',
    borderTop: '2px solid #f0f0f0',
    marginTop: 'auto',
  },
  price: {
    height: '1.75rem',
    width: '100px',
  },
  badge: {
    height: '1.5rem',
    width: '80px',
    borderRadius: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '2rem',
  },
  detailContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2rem',
  },
  detailImage: {
    width: '100%',
    height: '480px',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  detailContent: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '20px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    padding: '1rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
};

// Inject shimmer animation
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = shimmer;
  document.head.appendChild(styleSheet);
}

export default SkeletonCard;
