import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import journeyService from '../../services/journeyService';
import PhotoUploadModal from './PhotoUploadModal';
import ShareModal from './ShareModal';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardTitle, CardHeader } from '../ui/card';
import { ArrowLeft, Calendar, MapPin, Tag, Users, Heart, Camera, User, Trash2, Plus, Share2, Lock } from 'lucide-react';
import { toast } from 'sonner';

const PhotoGallery = React.memo(({ photos, onPhotoClick, onDeletePhoto, canDelete, deletingPhotoId }) => {
  if (!photos || photos.length === 0) {
    return (
      <div className="text-center py-12">
        <Camera className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-500 text-lg">No photos uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {photos.map((photo, index) => (
        <div key={photo.id || index} className="relative group aspect-square bg-slate-200 rounded-lg overflow-hidden cursor-pointer transition-transform hover:scale-105">
          <img
            src={photo.thumbnailUrl || photo.imageUrl}
            alt={photo.caption || `Photo ${index + 1}`}
            className="w-full h-full object-cover"
            onClick={() => onPhotoClick(index)}
            loading="lazy"
          />
          {photo.caption && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
              <p className="text-white text-sm truncate">{photo.caption}</p>
            </div>
          )}

          {canDelete && (
            <Button
              variant="destructive"
              size="sm"
              className={`absolute top-2 right-2 w-8 h-8 rounded-full transition-opacity z-10 ${deletingPhotoId === photo.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              onClick={(e) => {
                e.stopPropagation();
                onDeletePhoto(photo.id, e);
              }}
              disabled={deletingPhotoId === photo.id}
            >
              {deletingPhotoId === photo.id ? '⏳' : <Trash2 className="w-4 h-4" />}
            </Button>
          )}
        </div>
      ))}
    </div>
  );
});

export default function ViewJourneyPage() {
  const { journeyId } = useParams();
  const navigate = useNavigate();
  const { user, authenticatedFetch, isAuthenticated, isLoading: authLoading } = useAuth();

  const [journey, setJourney] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const isOwner = useMemo(() => {
    if (!isAuthenticated || !user?.username || !journey?.username) return false;
  })

  const fetchJourneyDetails = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setUnauthorized(false);

    try {
      const journeyData = await journeyService.getJourneyById(journeyId, authenticatedFetch);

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
        updatedAt: journeyData.updatedAt,
        image: journeyData.photos && journeyData.photos.length > 0
          ? journeyData.photos[0].imageUrl
          : "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop"
      };

      setJourney(transformedJourney);
    } catch (err) {
      if (err.response?.status === 404) setError('Journey not found.');
      else if (err.response?.status === 403) setUnauthorized(true);
      else if (err.response?.status === 401) setError('Authentication required.');
      else setError(`Failed to load journey: ${err.message}`);
      toast.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchJourneyDetails();
    }
  }, [])

  const handleReactToJourney = useCallback(async () => {
    if (!isAuthenticated) return navigate('/');
    try {
      const updatedJourney = await journeyService.reactToJourney(journey.id, 1, authenticatedFetch);
      setJourney(prev => ({ ...prev, reactions: updatedJourney.reactions }));
    } catch (error) {
      toast.error('Failed to react to journey.');
    }
  }, [isAuthenticated, journey?.id, authenticatedFetch, navigate]);

  const handleDeleteJourney = useCallback(async () => {
    if (!isOwner) return toast.error('You can only delete your own journeys.');
    if (!window.confirm('Are you sure you want to delete this journey? This action cannot be undone.')) return;

    try {
      await journeyService.deleteJourney(journey.id, user.id, authenticatedFetch);
      toast.success('Journey deleted.');
      navigate('/dashboard/journey-log');
    } catch (error) {
      toast.error('Failed to delete journey.');
    }
  }, [isOwner, journey?.id, user?.id, authenticatedFetch, navigate]);

  const handleDeletePhoto = useCallback(async (photoId) => {
    if (!isOwner) return toast.error('You can only delete photos from your own journeys.');
    if (!window.confirm('Are you sure you want to delete this photo?')) return;

    setDeletingPhotoId(photoId);
    try {
      await journeyService.deletePhoto(journey.id, photoId, authenticatedFetch);
      setJourney(prev => {
        const newPhotos = prev.photos.filter(p => p.id !== photoId);
        if (showPhotoViewer) {
          const deletedIndex = prev.photos.findIndex(p => p.id === photoId);
          if (newPhotos.length === 0) setShowPhotoViewer(false);
          else if (deletedIndex <= selectedPhotoIndex) {
            setSelectedPhotoIndex(Math.max(0, selectedPhotoIndex - 1));
          }
        }
        return { ...prev, photos: newPhotos };
      });
      toast.success('Photo deleted.');
    } catch (error) {
      toast.error('Failed to delete photo.');
    } finally {
      setDeletingPhotoId(null);
    }
  }, [isOwner, journey?.id, authenticatedFetch, showPhotoViewer, selectedPhotoIndex]);

  const handlePhotoClick = useCallback((index) => {
    setSelectedPhotoIndex(index);
    setShowPhotoViewer(true);
  }, []);

  const handleCloseViewer = useCallback(() => { setShowPhotoViewer(false) }, []);

  const navigatePhoto = useCallback((direction) => {
    if (direction === 'next' && selectedPhotoIndex < journey.photos.length - 1) {
      setSelectedPhotoIndex(selectedPhotoIndex + 1);
    } else if (direction === 'prev' && selectedPhotoIndex > 0) {
      setSelectedPhotoIndex(selectedPhotoIndex - 1);
    }
  }, [journey?.photos.length]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowRight') navigatePhoto('next');
    else if (e.key === 'ArrowLeft') navigatePhoto('prev');
    else if (e.key === 'Escape') handleCloseViewer();
    else if (e.key === 'Delete' && isOwner) {
      const currentPhoto = journey?.photos[selectedPhotoIndex];
      if (currentPhoto) handleDeletePhoto(currentPhoto.id);
    }
  }, [navigatePhoto, handleCloseViewer, isOwner, journey?.photos, selectedPhotoIndex, handleDeletePhoto]);

  useEffect(() => {
    if (showPhotoViewer) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
      };
    }
  }, [showPhotoViewer, handleKeyDown]);

  const openUploadModal = useCallback(() => {
    if (!isOwner) return toast.error('You can only add photos to your own journeys.');
    setShowUploadModal(true);
  }, [isOwner]);

  const closeUploadModal = () => {
    setShowUploadModal(false);
  };

  const openShareModal = () => {
    setShowShareModal(true);
  };

  const closeShareModal = () => {
    setShowShareModal(false);
  };

  const handlePhotosUploaded = (uploadedFiles) => {
    setJourney(prev => ({
      ...prev,
      photos: [...prev.photos, ...uploadedFiles]
    }));
    closeUploadModal();
  };

  // Loading state for authentication
  if (authLoading) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <div className="flex">
          <div className="flex-1 flex flex-col items-center justify-center py-24">
            <div className="relative mb-8">
              <div className="w-16 h-16 border-4 border-orange-200 rounded-full animate-spin"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-orange-500 rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Checking authentication...</h3>
              <p className="text-slate-500">Please wait</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state for journey data
  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <div className="flex">
          <div className="flex-1 flex flex-col items-center justify-center py-24">
            <div className="relative mb-8">
              <div className="w-16 h-16 border-4 border-orange-200 rounded-full animate-spin"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-orange-500 rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Loading journey details...</h3>
              <p className="text-slate-500">Please wait while we fetch your adventure</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Unauthorized access
  if (unauthorized) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <div className="flex">
          <div className="flex-1 flex justify-center py-24">
            <Card className="border-slate-200 shadow-lg max-w-md">
              <CardContent className="p-10 text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Lock className="w-8 h-8 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">Access Restricted</h2>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  You don't have permission to view this journey. It may be private or you may not be authorized to access it.
                </p>
                <div className="flex gap-4 justify-center">
                  <Button asChild className="bg-orange-500 hover:bg-orange-600">
                    <Link to="/dashboard/journey-log">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Journeys
                    </Link>
                  </Button>
                  {!isAuthenticated && (
                    <Button variant="outline" asChild>
                      <Link to="/">
                        Login
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !journey) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <div className="flex">
          <div className="flex-1 flex justify-center py-24">
            <Card className="border-slate-200 shadow-lg max-w-md">
              <CardContent className="p-10 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl">⚠️</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">Journey Not Found</h2>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  {error || 'The journey you are looking for does not exist.'}
                </p>
                <div className="flex gap-4 justify-center">
                  <Button onClick={() => fetchJourneyDetails()} className="bg-orange-500 hover:bg-orange-600">
                    Try Again
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/dashboard/journey-log">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Journeys
                    </Link>
                  </Button>
                  {!isAuthenticated && error.includes('Authentication required') && (
                    <Button variant="outline" asChild>
                      <Link to="/login">
                        Login
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const detailItems = [
    { icon: Calendar, label: "Dates", value: journey.dates },
    { icon: MapPin, label: "Location", value: journey.location },
    { icon: journey.travelType === "Solo Travel" ? User : Users, label: "Travel Type", value: journey.travelType || "Not specified" },
    { icon: Camera, label: "Photos", value: `${journey.photos.length} Uploaded` },
    { icon: Heart, label: "Reactions", value: `${journey.reactions} Received` },
  ];

  return (
    <div className="bg-slate-50 min-h-screen font-sans">
      <div className="flex">
        <div className="flex-1">
          <header className="relative">
            <div className="h-64 md:h-80 w-full">
              <img src={journey.image} alt={journey.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40" />
            </div>
            <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end">
              <div className="pb-8 text-white">
                <Link to="/dashboard/journey-log" className="inline-flex items-center gap-2 text-sm font-semibold opacity-80 hover:opacity-100 transition-opacity mb-4">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Journeys
                </Link>
                <h1 className="text-4xl md:text-6xl font-bold leading-tight">{journey.title}</h1>
                <p className="text-xl md:text-2xl font-serif opacity-90 mt-2">{journey.location}</p>

                <div className="flex gap-4 mt-6 flex-wrap">
                  {/* React Button - Show to authenticated users */}
                  {isAuthenticated ? (
                    <Button
                      variant="outline"
                      className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
                      onClick={handleReactToJourney}
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      {journey.reactions}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
                      onClick={() => navigate('/')}
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      {journey.reactions} (Login to React)
                    </Button>
                  )}

                  {/* Share Button - Available to everyone who can view */}
                  <Button
                    className="bg-orange-500 hover:bg-orange-600"
                    onClick={openShareModal}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Journey
                  </Button>

                  {/* Owner-only buttons */}
                  {isOwner && (
                    <>
                      <Button
                        className="bg-orange-500 hover:bg-orange-600"
                        onClick={openUploadModal}
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Add Photos
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDeleteJourney}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Journey
                      </Button>
                    </>
                  )}

                  {/* Show login prompt for non-authenticated users */}
                  {!isAuthenticated && (
                    <Button
                      variant="outline"
                      className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
                      onClick={() => navigate('/')}
                    >
                      Login to Interact
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              <aside className="lg:col-span-1 space-y-6">
                <Card className="shadow-sm border-slate-200">
                  <CardHeader>
                    <CardTitle className="text-xl">Journey Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {detailItems.map(item => (
                      <div key={item.label} className="flex items-start">
                        <item.icon className="w-5 h-5 mt-0.5 mr-3 text-blue-600 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-slate-500">{item.label}</p>
                          <p className="font-medium text-slate-800">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {journey.tags && journey.tags.length > 0 && (
                  <Card className="shadow-sm border-slate-200">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Tag className="w-5 h-5 text-blue-600" />
                        Tags
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {journey.tags.map(tag => (
                        <Badge key={tag} className="bg-blue-100 text-blue-800 font-medium">{tag}</Badge>
                      ))}
                    </CardContent>
                  </Card>
                )}

                <Card className="shadow-sm border-slate-200">
                  <CardHeader>
                    <CardTitle className="text-xl">Journey Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-slate-600">
                    <p><strong>Created by:</strong> {journey.username}</p>
                    <p><strong>Created:</strong> {new Date(journey.createdAt).toLocaleDateString()}</p>
                    {journey.updatedAt !== journey.createdAt && (
                      <p><strong>Updated:</strong> {new Date(journey.updatedAt).toLocaleDateString()}</p>
                    )}
                    <p><strong>Visibility:</strong> {journey.visibility === 'ANYONE' ? 'Public' : 'Followers Only'}</p>
                    {isOwner && (
                      <p><strong>Status:</strong> <Badge variant="secondary">You own this journey</Badge></p>
                    )}
                    {!isAuthenticated && (
                      <p><strong>Note:</strong> <Badge variant="outline">Login to interact with this journey</Badge></p>
                    )}
                    {isAuthenticated && !isOwner && (
                      <p><strong>Status:</strong> <Badge variant="outline">Viewing as {user.username}</Badge></p>
                    )}
                  </CardContent>
                </Card>
              </aside>

              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 border-b pb-2">About This Journey</h2>
                  <p className="text-slate-700 font-serif leading-loose text-lg">{journey.description}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 border-b pb-2">
                      Photo Gallery ({journey.photos.length})
                    </h2>
                    {/* Only show Add Photos button to journey owner */}
                    {isOwner && (
                      <Button
                        onClick={openUploadModal}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Photos
                      </Button>
                    )}
                  </div>

                  <PhotoGallery
                    photos={journey.photos}
                    onPhotoClick={handlePhotoClick}
                    onDeletePhoto={handleDeletePhoto}
                    canDelete={isOwner} // Only owner can delete photos
                    deletingPhotoId={deletingPhotoId}
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Only show upload modal to owner */}
      {showUploadModal && isOwner && (
        <PhotoUploadModal
          journeyId={journey.id}
          journeyTitle={journey.title}
          onClose={closeUploadModal}
          onPhotosUploaded={handlePhotosUploaded}
        />
      )}

      {showShareModal && (
        <ShareModal
          journey={journey}
          user={user}
          onClose={closeShareModal}
        />
      )}

      {showPhotoViewer && journey.photos.length > 0 && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50" onClick={handleCloseViewer}>
          <div className="relative max-w-7xl max-h-full w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 z-10"
              onClick={handleCloseViewer}
            >
              ×
            </Button>

            {/* Delete button in photo viewer - only for journey owner */}
            {isOwner && (
              <Button
                variant="destructive"
                size="lg"
                className={`absolute top-4 left-4 z-20 bg-red-600 text-white hover:bg-red-700 ${deletingPhotoId === journey.photos[selectedPhotoIndex]?.id ? 'opacity-50' : 'opacity-100'
                  }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeletePhoto(journey.photos[selectedPhotoIndex]?.id);
                }}
                disabled={deletingPhotoId === journey.photos[selectedPhotoIndex]?.id}
              >
                {deletingPhotoId === journey.photos[selectedPhotoIndex]?.id ? (
                  <>⏳ Deleting...</>
                ) : (
                  <><Trash2 className="w-4 h-4 mr-2" /> Delete</>
                )}
              </Button>
            )}

            <div className="flex items-center gap-4 w-full h-full">
              <Button
                variant="ghost"
                size="sm"
                className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 disabled:opacity-30"
                onClick={(e) => {
                  e.stopPropagation();
                  navigatePhoto('prev');
                }}
                disabled={selectedPhotoIndex === 0}
              >
                <ArrowLeft className="w-6 h-6" />
              </Button>

              <div className="flex-1 text-center">
                <img
                  src={journey.photos[selectedPhotoIndex]?.imageUrl}
                  alt={journey.photos[selectedPhotoIndex]?.caption || `Photo ${selectedPhotoIndex + 1}`}
                  className="max-w-full max-h-[80vh] object-contain rounded-lg"
                />

                <div className="mt-4 text-white">
                  <p className="text-sm opacity-80">
                    {selectedPhotoIndex + 1} of {journey.photos.length}
                  </p>
                  {journey.photos[selectedPhotoIndex]?.caption && (
                    <p className="text-lg mt-2">
                      {journey.photos[selectedPhotoIndex].caption}
                    </p>
                  )}
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 disabled:opacity-30"
                onClick={(e) => {
                  e.stopPropagation();
                  navigatePhoto('next');
                }}
                disabled={selectedPhotoIndex === journey.photos.length - 1}
              >
                <ArrowLeft className="w-6 h-6 rotate-180" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}