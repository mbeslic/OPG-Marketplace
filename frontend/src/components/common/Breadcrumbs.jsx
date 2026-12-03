import { Link } from 'react-router-dom';

// Breadcrumb component for better navigation
function Breadcrumbs({ items }) {
  return (
    <nav style={styles.nav} aria-label="Breadcrumb">
      <ol style={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} style={styles.item}>
              {!isLast ? (
                <>
                  <Link to={item.path} style={styles.link}>
                    {item.label}
                  </Link>
                  <span style={styles.separator}>›</span>
                </>
              ) : (
                <span style={styles.current}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const styles = {
  nav: {
    marginBottom: '2rem',
  },
  list: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    listStyle: 'none',
    padding: 0,
    margin: 0,
    gap: '0.5rem',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  link: {
    color: '#4caf50',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
  },
  separator: {
    color: '#999',
    fontSize: '1.2rem',
    userSelect: 'none',
  },
  current: {
    color: '#666',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
};

export default Breadcrumbs;
