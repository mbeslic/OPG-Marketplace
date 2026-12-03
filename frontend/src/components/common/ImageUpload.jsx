import { useState } from 'react';
import { getImageUrl } from '../../utils/imageUrl';

function ImageUpload({
  label = 'Upload Images',
  multiple = false,
  maxFiles = 5,
  currentImages = [],
  onUpload,
  onDelete,
  loading = false,
  showPreview = true,
}) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);

    if (!multiple && files.length > 1) {
      alert('Please select only one file');
      return;
    }

    if (files.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    // Validate file types
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));

    if (invalidFiles.length > 0) {
      alert('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }

    // Validate file sizes (5MB max)
    const maxSize = 5 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > maxSize);

    if (oversizedFiles.length > 0) {
      alert('File size must be less than 5MB');
      return;
    }

    setSelectedFiles(files);

    // Create preview URLs
    if (showPreview) {
      const urls = files.map(file => URL.createObjectURL(file));
      setPreviewUrls(urls);
    }
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to upload');
      return;
    }

    onUpload(selectedFiles);
    setSelectedFiles([]);
    setPreviewUrls([]);
  };

  const handleClearSelection = () => {
    setSelectedFiles([]);
    setPreviewUrls([]);
    // Reset file input
    const fileInput = document.getElementById('image-upload-input');
    if (fileInput) fileInput.value = '';
  };

  return (
    <div style={styles.container}>
      <label style={styles.label}>{label}</label>

      {/* File Input */}
      <div style={styles.inputContainer}>
        <input
          id="image-upload-input"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          multiple={multiple}
          onChange={handleFileSelect}
          style={styles.fileInput}
          disabled={loading}
        />
        <label htmlFor="image-upload-input" style={styles.fileInputLabel}>
          {multiple ? 'Choose Images' : 'Choose Image'}
        </label>
        <span style={styles.fileCount}>
          {selectedFiles.length > 0
            ? `${selectedFiles.length} file(s) selected`
            : 'No files selected'}
        </span>
      </div>

      {/* Selected Files Preview */}
      {showPreview && previewUrls.length > 0 && (
        <div style={styles.previewContainer}>
          <p style={styles.previewTitle}>Selected Files:</p>
          <div style={styles.previewGrid}>
            {previewUrls.map((url, index) => (
              <div key={index} style={styles.previewItem}>
                <img src={url} alt={`Preview ${index + 1}`} style={styles.previewImage} />
                <p style={styles.previewName}>{selectedFiles[index].name}</p>
              </div>
            ))}
          </div>
          <div style={styles.uploadActions}>
            <button
              onClick={handleUpload}
              disabled={loading}
              style={{...styles.uploadButton, ...(loading && styles.uploadButtonDisabled)}}
            >
              {loading ? 'Uploading...' : 'Upload'}
            </button>
            <button
              onClick={handleClearSelection}
              disabled={loading}
              style={styles.clearButton}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Current Images */}
      {currentImages.length > 0 && (
        <div style={styles.currentImagesContainer}>
          <p style={styles.currentImagesTitle}>Current Images:</p>
          <div style={styles.currentImagesGrid}>
            {currentImages.map((imageUrl, index) => (
              <div key={index} style={styles.currentImageItem}>
                <img
                  src={getImageUrl(imageUrl)}
                  alt={`Current ${index + 1}`}
                  style={styles.currentImage}
                />
                {onDelete && (
                  <button
                    onClick={() => onDelete(imageUrl)}
                    disabled={loading}
                    style={styles.deleteButton}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <p style={styles.helpText}>
        {multiple
          ? `Maximum ${maxFiles} images. Accepted formats: JPEG, PNG, GIF, WebP. Max size: 5MB each.`
          : 'Accepted formats: JPEG, PNG, GIF, WebP. Max size: 5MB.'}
      </p>
    </div>
  );
}

const styles = {
  container: {
    marginBottom: '2rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#333',
    fontSize: '1rem',
  },
  inputContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  },
  fileInput: {
    display: 'none',
  },
  fileInputLabel: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  fileCount: {
    fontSize: '0.9rem',
    color: '#666',
  },
  previewContainer: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '2px dashed #e0e0e0',
  },
  previewTitle: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#333',
    marginBottom: '1rem',
  },
  previewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '1rem',
    marginBottom: '1rem',
  },
  previewItem: {
    textAlign: 'center',
  },
  previewImage: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '8px',
    border: '2px solid #e0e0e0',
  },
  previewName: {
    fontSize: '0.85rem',
    color: '#666',
    marginTop: '0.5rem',
    wordBreak: 'break-word',
  },
  uploadActions: {
    display: 'flex',
    gap: '1rem',
  },
  uploadButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  uploadButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  clearButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  currentImagesContainer: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: '#fff',
    borderRadius: '8px',
    border: '2px solid #e8f5e9',
  },
  currentImagesTitle: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  currentImagesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '1rem',
  },
  currentImageItem: {
    position: 'relative',
  },
  currentImage: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '8px',
    border: '2px solid #e0e0e0',
  },
  deleteButton: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.5rem',
    width: '30px',
    height: '30px',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: '1',
  },
  helpText: {
    fontSize: '0.85rem',
    color: '#666',
    marginTop: '0.5rem',
    fontStyle: 'italic',
  },
};

export default ImageUpload;
