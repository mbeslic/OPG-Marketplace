import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function AdminFarms() {
  const navigate = useNavigate();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState(null);

  useEffect(() => {
    fetchFarms();
  }, [search, currentPage]);

  const fetchFarms = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      params.append('page', currentPage);

      const res = await api.get(`/api/admin/farms?${params}`);
      if (res.data.success) {
        setFarms(res.data.farms);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load farms');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (farmId) => {
    try {
      const res = await api.delete(`/api/admin/farms/${farmId}`);
      if (res.data.success) {
        setSuccess('Farm deleted successfully');
        setDeleteModal(null);
        fetchFarms();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete farm');
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Farm Management</h1>
          <p style={styles.subtitle}>Manage all farms on the platform</p>
        </div>
        <button onClick={() => navigate('/admin')} style={styles.backButton}>
          ← Back to Dashboard
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Search */}
      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Search by farm name or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Farms Table */}
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th style={styles.th}>Farm Name</th>
              <th style={styles.th}>Owner</th>
              <th style={styles.th}>Location</th>
              <th style={styles.th}>Contact</th>
              <th style={styles.th}>Created</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {farms.map((farm) => (
              <tr key={farm._id} style={styles.tableRow}>
                <td style={styles.td}>{farm.name}</td>
                <td style={styles.td}>{farm.owner?.name || 'N/A'}</td>
                <td style={styles.td}>{farm.location?.city}, {farm.location?.region}</td>
                <td style={styles.td}>{farm.contact?.phone}</td>
                <td style={styles.td}>
                  {new Date(farm.createdAt).toLocaleDateString()}
                </td>
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <button
                      onClick={() => navigate(`/farms/${farm._id}`)}
                      style={styles.viewButton}
                    >
                      View
                    </button>
                    <button
                      onClick={() => setDeleteModal(farm)}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            style={{...styles.pageButton, ...(currentPage === 1 && styles.pageButtonDisabled)}}
          >
            Previous
          </button>
          <span style={styles.pageInfo}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{...styles.pageButton, ...(currentPage === totalPages && styles.pageButtonDisabled)}}
          >
            Next
          </button>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div style={styles.modalOverlay} onClick={() => setDeleteModal(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Delete Farm</h2>
            <p style={styles.modalText}>
              Are you sure you want to delete <strong>{deleteModal.name}</strong>?
              <span style={styles.warningText}>
                <br /><br />
                Warning: This will also delete all products from this farm!
              </span>
            </p>
            <div style={styles.modalActions}>
              <button
                onClick={() => setDeleteModal(null)}
                style={styles.modalCancelButton}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal._id)}
                style={styles.modalConfirmButton}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    margin: 0,
  },
  backButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  filters: {
    marginBottom: '2rem',
  },
  searchInput: {
    width: '100%',
    maxWidth: '500px',
    padding: '0.75rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '1rem',
  },
  tableContainer: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '2rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    backgroundColor: '#f5f5f5',
  },
  th: {
    padding: '1rem',
    textAlign: 'left',
    fontWeight: '600',
    color: '#2d5016',
    borderBottom: '2px solid #e8f5e9',
  },
  tableRow: {
    borderBottom: '1px solid #f0f0f0',
  },
  td: {
    padding: '1rem',
    color: '#333',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  viewButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
  },
  pageButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  pageButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  pageInfo: {
    fontSize: '1rem',
    color: '#666',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '2rem',
    maxWidth: '500px',
    width: '90%',
  },
  modalTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  modalText: {
    color: '#666',
    marginBottom: '1.5rem',
  },
  warningText: {
    color: '#dc3545',
    fontWeight: '600',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  modalCancelButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    color: '#333',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  modalConfirmButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default AdminFarms;
