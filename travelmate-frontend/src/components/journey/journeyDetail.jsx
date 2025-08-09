import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import journeyService from '../../services/journeyService';
import Header from '../ui-components/Header';
import Sidebar from '../ui-components/Sidebar';
import PhotoUploadModal from './PhotoUploadModal';
import './journeyDetail.css';

function JourneyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, authenticatedFetch } = useAuth();

  const [journey, setJourney] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);

  useEffect(() => {
    if (id && authenticatedFetch) {
      fetchJourneyDetails();
    }
  }, [id, authenticatedFetch]);

  const fetchJourneyDetails = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      console.log('Fetching journey details for ID:', id);
      const journeyData = await journeyService.getJourneyById(id, authenticatedFetch);
      console.log('Journey data received:', journeyData);
      
      const transformedJourney = {
        id: journeyData.id,
        title: journeyData.title,
        location: journeyData.location,
        description: journeyData.description,
        startDate: journeyData.startDate,
        endDate: journeyData.endDate,
        dates: journeyData.startDate && journeyData.endDate
          ? `${journeyData.startDate} - ${journeyData.endDate}`
          : 'Dates TBD',
        travelType: journeyData.travelType,
        tags: journeyData.tags || [],
        visibility: journeyData.visibility,
        reactions: journeyData.reactions || 0,
        followers: journeyData.followers || 0,
        photos: journeyData.photos || [],
        username: journeyData.username,
        userProfileImage: journeyData.userProfileImage,
        userId: journeyData.userId,
        createdAt: journeyData.createdAt,
        updatedAt: journeyData.updatedAt
      };
      
      setJourney(transformedJourney);
    } catch (err) {
      console.error('Error fetching journey details:', err);
      setError(`Failed to load journey details: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    fetchJourneyDetails();
  };

  const handleReactToJourney = async () => {
    try {
      const updatedJourney = await journeyService.reactToJourney(journey.id, 1, authenticatedFetch);
      setJourney(prev => ({ ...prev, reactions: updatedJourney.reactions }));
    } catch (error) {
      console.error('Error reacting to journey:', error);
    }
  };

  const handleDeleteJourney = async () => {
    if (!window.confirm('Are you sure you want to delete this journey?')) {
      return;
    }

    try {
      await journeyService.deleteJourney(journey.id, user.id, authenticatedFetch);
      navigate('/journey-log');
    } catch (error) {
      console.error('Error deleting journey:', error);
      alert('Failed to delete journey. Please try again.');
    }
  };

  const handleDeletePhoto = async (photoId, event) => {
    // Prevent photo viewer from opening when delete button is clicked
    if (event) {
      event.stopPropagation();
    }
    
    if (!window.confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    setDeletingPhotoId(photoId);
    
    try {
      await journeyService.deletePhoto(journey.id, photoId, authenticatedFetch);
      
      // Find the index of the photo being deleted
      const photoIndex = journey.photos.findIndex(photo => photo.id === photoId);
      
      // Remove the photo from the journey state
      setJourney(prev => ({
        ...prev,
        photos: prev.photos.filter(photo => photo.id !== photoId)
      }));
      
      // Handle photo viewer adjustments
      if (showPhotoViewer) {
        if (journey.photos.length === 1) {
          // If it's the last photo, close the viewer
          setShowPhotoViewer(false);
        } else if (photoIndex === selectedPhotoIndex) {
          // If we're viewing the deleted photo
          if (selectedPhotoIndex >= journey.photos.length - 1) {
            // If it's the last photo, go to previous
            setSelectedPhotoIndex(Math.max(0, selectedPhotoIndex - 1));
          }
          // Otherwise, keep the same index (next photo will slide into place)
        } else if (photoIndex < selectedPhotoIndex) {
          // If we deleted a photo before the current one, adjust the index
          setSelectedPhotoIndex(selectedPhotoIndex - 1);
        }
      }
      
    } catch (error) {
      console.error('Error deleting photo:', error);
      alert('Failed to delete photo. Please try again.');
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handlePhotoClick = (index) => {
    setSelectedPhotoIndex(index);
    setShowPhotoViewer(true);
  };

  const handleCloseViewer = () => {
    setShowPhotoViewer(false);
  };

  const navigatePhoto = (direction) => {
    if (direction === 'next' && selectedPhotoIndex < journey.photos.length - 1) {
      setSelectedPhotoIndex(selectedPhotoIndex + 1);
    } else if (direction === 'prev' && selectedPhotoIndex > 0) {
      setSelectedPhotoIndex(selectedPhotoIndex - 1);
    }
  };

  const handleKeyDown = (e) => {
    if (!showPhotoViewer) return;
    
    if (e.key === 'ArrowRight') {
      navigatePhoto('next');
    } else if (e.key === 'ArrowLeft') {
      navigatePhoto('prev');
    } else if (e.key === 'Escape') {
      setShowPhotoViewer(false);
    } else if (e.key === 'Delete' && user && user.id === journey.userId) {
      // Allow deleting photo with Delete key
      const currentPhoto = journey.photos[selectedPhotoIndex];
      if (currentPhoto) {
        handleDeletePhoto(currentPhoto.id);
      }
    }
  };

  useEffect(() => {
    if (showPhotoViewer) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showPhotoViewer, selectedPhotoIndex, journey]);

  const openUploadModal = () => {
    setShowUploadModal(true);
  };

  const closeUploadModal = () => {
    setShowUploadModal(false);
  };

  const handlePhotosUploaded = (uploadedFiles) => {
    console.log('Photos uploaded:', uploadedFiles);
    setJourney(prev => ({
      ...prev,
      photos: [...prev.photos, ...uploadedFiles]
    }));
    closeUploadModal();
  };

  if (isLoading) {
    return (
      <div className="journey-detail-layout">
        <Header />
        <div className="main-content">
          <Sidebar />
          <main className="journey-detail-main">
            <div className="loading">
              <div className="loading-spinner"></div>
              <span>Loading journey details...</span>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div className="journey-detail-layout">
        <Header />
        <div className="main-content">
          <Sidebar />
          <main className="journey-detail-main">
            <div className="error-state">
              <h2>Journey Not Found</h2>
              <p>{error || 'The journey you are looking for does not exist.'}</p>
              <div className="error-actions">
                <button onClick={handleRetry} className="retry-btn">
                  Try Again
                </button>
                <button onClick={() => navigate('/journey-log')} className="back-btn">
                  Back to Journey Log
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="journey-detail-layout">
      <Header />
      <div className="main-content">
        <Sidebar />
        <main className="journey-detail-main">
          {/* Back Navigation */}
          <div className="journey-detail-nav">
            <button onClick={() => navigate('/journey-log')} className="back-btn">
              ← Back to Journey Log
            </button>
          </div>

          {/* Journey Header */}
          <div className="journey-detail-header">
            <div className="journey-title-section">
              <h1>{journey.title}</h1>
              <p className="journey-location">📍 {journey.location}</p>
              <p className="journey-dates">📅 {journey.dates}</p>
              {journey.travelType && (
                <div className="travel-type">
                  <span className="type-badge">{journey.travelType}</span>
                </div>
              )}
            </div>
            
            <div className="journey-actions">
              <button 
                className="reaction-btn"
                onClick={handleReactToJourney}
              >
                ❤️ {journey.reactions}
              </button>
              {user && user.id === journey.userId && (
                <>
                  <button 
                    className="add-photos-btn"
                    onClick={openUploadModal}
                  >
                    📷 Add Photos
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={handleDeleteJourney}
                  >
                    🗑️ Delete Journey
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Journey Content */}
          <div className="journey-detail-content">
            {/* Journey Info */}
            <div className="journey-info-section">
              <div className="journey-description">
                <h3>About This Journey</h3>
                <p>{journey.description}</p>
              </div>

              {journey.tags && journey.tags.length > 0 && (
                <div className="journey-tags-section">
                  <h4>Tags</h4>
                  <div className="journey-tags">
                    {journey.tags.map((tag, index) => (
                      <span key={index} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              
            </div>

            {/* Photos Section */}
            <div className="journey-photos-section">
              <div className="photos-header">
                <h3>Photos ({journey.photos.length})</h3>
                {user && user.id === journey.userId && (
                  <button 
                    className="add-photos-btn-small"
                    onClick={openUploadModal}
                  >
                    + Add Photos
                  </button>
                )}
              </div>

              {journey.photos.length > 0 ? (
                <div className="photos-grid">
                  {journey.photos.map((photo, index) => (
                    <div 
                      key={photo.id || index} 
                      className="photo-item"
                      onClick={() => handlePhotoClick(index)}
                    >
                      <img 
                        src={photo.thumbnailUrl || photo.imageUrl} 
                        alt={photo.caption || `Photo ${index + 1}`}
                        loading="lazy"
                      />
                      {photo.caption && (
                        <div className="photo-caption">
                          {photo.caption}
                        </div>
                      )}
                      
                      {/* Delete button - only show for photo owner */}
                      {user && user.id === journey.userId && (
                        <button
                          className={`photo-delete-btn ${deletingPhotoId === photo.id ? 'deleting' : ''}`}
                          onClick={(e) => handleDeletePhoto(photo.id, e)}
                          disabled={deletingPhotoId === photo.id}
                          title="Delete photo"
                        >
                          {deletingPhotoId === photo.id ? '⏳' : '🗑️'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-photos">
                  <p>No photos uploaded yet.</p>
                  {user && user.id === journey.userId && (
                    <button 
                      className="add-photos-btn"
                      onClick={openUploadModal}
                    >
                      📷 Add First Photo
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Photo Upload Modal */}
      {showUploadModal && (
        <PhotoUploadModal
          journeyId={journey.id}
          journeyTitle={journey.title}
          onClose={closeUploadModal}
          onPhotosUploaded={handlePhotosUploaded}
        />
      )}

    
      {showPhotoViewer && journey.photos.length > 0 && (
        <div className="photo-viewer-modal" onClick={handleCloseViewer}>
          <div className="photo-viewer-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseViewer}>×</button>
              <button
                className={`viewer-delete-btn ${deletingPhotoId === journey.photos[selectedPhotoIndex]?.id ? 'deleting' : ''}`}
                onClick={() => handleDeletePhoto(journey.photos[selectedPhotoIndex]?.id)}
                disabled={deletingPhotoId === journey.photos[selectedPhotoIndex]?.id}
                title="Delete photo (or press Delete key)"
              >
                {deletingPhotoId === journey.photos[selectedPhotoIndex]?.id ? '⏳ Deleting...' : '🗑️ Delete'}
              </button>
            
            
            <div className="photo-viewer">
              <button 
                className="nav-btn prev-btn"
                onClick={() => navigatePhoto('prev')}
                disabled={selectedPhotoIndex === 0}
              >
                ←
              </button>
              
              <div className="photo-display">
                <img 
                  src={journey.photos[selectedPhotoIndex]?.imageUrl}
                  alt={journey.photos[selectedPhotoIndex]?.caption || `Photo ${selectedPhotoIndex + 1}`}
                />
                
                <div className="photo-info">
                  <p className="photo-counter">
                    {selectedPhotoIndex + 1} of {journey.photos.length}
                  </p>
                  {journey.photos[selectedPhotoIndex]?.caption && (
                    <p className="photo-caption">
                      {journey.photos[selectedPhotoIndex].caption}
                    </p>
                  )}
                </div>
              </div>
              
              <button 
                className="nav-btn next-btn"
                onClick={() => navigatePhoto('next')}
                disabled={selectedPhotoIndex === journey.photos.length - 1}
              >
                →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JourneyDetail;