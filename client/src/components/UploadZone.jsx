import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCloudUploadAlt, FaFilePdf, FaCog } from 'react-icons/fa';

const UploadZone = ({ onFileSelect, loading, error }) => {
    const [isDragActive, setIsDragActive] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragActive(true);
    };

    const handleDragLeave = () => {
        setIsDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };


    return (
        <div className="upload-container">
            <motion.div
                layoutId="upload-card"
                className={`glass-panel upload-card ${isDragActive ? 'active' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="loading-state"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                className="spinner-ring"
                            />
                            <p>Analyzing Resume Structure...</p>
                            <p className="loading-sub">Parsing keywords & metrics</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="upload"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="upload-content"
                        >
                            <div className="icon-wrapper">
                                <FaCloudUploadAlt className="upload-icon" />
                            </div>
                            <h3>Upload your Resume</h3>
                            <p>Drag & drop your PDF here or click to browse</p>

                            <label htmlFor="file-upload" className="btn-secondary">
                                Browse Files
                            </label>
                            <input
                                id="file-upload"
                                type="file"
                                accept=".pdf"
                                onChange={handleChange}
                                hidden
                            />

                            <p className="formats-hint">Supported Format: PDF (Max 5MB)</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="error-toast"
                    >
                        {error}
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default UploadZone;
