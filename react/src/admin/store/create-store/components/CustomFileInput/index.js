import { useState, useEffect, useRef, memo } from 'react';
import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import "./CustomFileInput.css"; // Maintain your exact stylesheets layout structures

const CustomFileInput = memo(function CustomFileInput({ onFilesChange }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const fileInputRef = useRef(null);

  // Synchronize dynamic preview URLs to completely prevent browser memory leaks
  useEffect(() => {
    if (selectedFiles.length === 0) {
      setPreviews([]);
      return;
    }

    const objectUrls = selectedFiles.map(file => URL.createObjectURL(file));
    setPreviews(objectUrls);

    // Garbage collection cleanup on component update or unmount hook
    return () => {
      objectUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const updatedList = [...selectedFiles, ...files];
      setSelectedFiles(updatedList);
      onFilesChange(updatedList);
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    const updatedList = selectedFiles.filter((_, idx) => idx !== indexToRemove);
    setSelectedFiles(updatedList);
    onFilesChange(updatedList);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      const updatedList = [...selectedFiles, ...files];
      setSelectedFiles(updatedList);
      onFilesChange(updatedList);
    }
  };

  const handleClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <SoftBox className="file-input-container">
      <input
        type="file"
        multiple
        onChange={handleFileChange}
        ref={fileInputRef}
        className="custom-file-input"
        accept="image/*"
        style={{ display: 'none' }} // Safely hide standard input element
      />
      <SoftBox
        className="file-drop-area"
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        sx={{ cursor: 'pointer' }}
      >
        {selectedFiles.length === 0 && (
          <SoftBox className="file-drop-text">
            Drag and drop some files here, or click to select files
          </SoftBox>
        )}
        <SoftBox className="file-preview-container" display="flex" flexWrap="wrap" gap={2}>
          {previews.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="file-preview-wrapper"
              onClick={(e) => e.stopPropagation()} // Stop wrapper triggers (e.g. click-to-upload prompt loops)
            >
              <img
                src={url}
                alt={`preview ${index}`}
                className="file-preview-image"
              />
              <button
                type="button"
                className="remove-file-button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile(index);
                }}
              >
                X
              </button>
            </div>
          ))}
        </SoftBox>
      </SoftBox>
    </SoftBox>
  );
});

CustomFileInput.propTypes = {
  onFilesChange: PropTypes.func.isRequired,
};

export default CustomFileInput;