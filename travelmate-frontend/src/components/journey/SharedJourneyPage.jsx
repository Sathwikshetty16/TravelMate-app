import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardTitle, CardHeader } from '../ui/card';
import { Calendar, MapPin, Tag, Users, Heart, Camera, User, ArrowLeft, Share2, AlertCircle } from 'lucide-react';

const PhotoGallery = ({ photos, onPhotoClick }) => {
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
        </div>
      ))}
    </div>
  );
};

export default function SharedJourneyPage() {
  const { shareToken } = useParams();
  const [journey, setJourney] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);

  useEffect(() => {
    if (shareToken) {
      fetchSharedJourney();
    }
  }, [shareToken]);

  const fetchSharedJourney = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`/api/journeys/shared/${shareToken}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('This shared journey link is invalid or has expired.');
        }
        throw new Error('Failed to load shared journey');
      }
      
      const journeyData = await response.json();
      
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
        reactions: journeyData.reactions || 0,
        photos: journeyData.photos || [],
        username: journeyData.username,
        userProfileImage: journeyData.userProfileImage,
        image: journeyData.photos && journeyData.photos.length > 0
          ? journeyData.photos[0].imageUrl
          : "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop"
      };
      
      setJourney(transformedJourney);
    } catch (err) {
      console.error('Error fetching shared journey:', err);
      setError(err.message || 'Failed to load shared journey. The link may be invalid or expired.');
    } finally {
      setIsLoading(false);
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
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Loading shared journey...</h3>
              <p className="text-slate-500">Please wait while we fetch this adventure</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <div className="flex">
          <div className="flex-1 flex justify-center py-24">
            <Card className="border-slate-200 shadow-lg max-w-md">
              <CardContent className="p-10 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">Journey Not Available</h2>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  {error || 'The shared journey you are looking for does not exist or has expired.'}
                </p>
                <Button onClick={() => fetchSharedJourney()} className="bg-orange-500 hover:bg-orange-600">
                  Try Again
                </Button>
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
              <img src={journey.image} alt={journey.title} className="w-full h-full object-cover"/>
              <div className="absolute inset-0 bg-black/40" />
            </div>
            <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end">
              <div className="pb-8 text-white">
                <div className="mb-4">
                  <Badge className="bg-orange-500 text-white flex items-center gap-1 w-fit">
                    <Share2 className="w-3 h-3" />
                    Shared Journey
                  </Badge>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold leading-tight">{journey.title}</h1>
                <p className="text-xl md:text-2xl font-serif opacity-90 mt-2">{journey.location}</p>
                {journey.username && (
                  <p className="text-lg opacity-80 mt-2">by {journey.username}</p>
                )}
                
                <div className="flex gap-4 mt-6 flex-wrap">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30 text-white">
                    <Heart className="w-4 h-4" />
                    {journey.reactions}
                  </div>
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
                        <item.icon className="w-5 h-5 mt-0.5 mr-3 text-orange-500 flex-shrink-0" />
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
                        <Tag className="w-5 h-5 text-orange-500"/>
                        Tags
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {journey.tags.map(tag => (
                        <Badge key={tag} className="bg-orange-100 text-orange-800 font-medium">{tag}</Badge>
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
                    <p><strong>Shared via link</strong></p>
                    <p className="text-xs text-slate-500 mt-2">
                      This journey has been shared with you. You can view all photos and details but cannot make changes.
                    </p>
                  </CardContent>
                </Card>
              </aside>

              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 border-b pb-2">About This Journey</h2>
                  <p className="text-slate-700 font-serif leading-loose text-lg">
                    {journey.description || "No description provided for this journey."}
                  </p>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 border-b pb-2">
                      Photo Gallery ({journey.photos.length})
                    </h2>
                  </div>
                  
                  <PhotoGallery 
                    photos={journey.photos}
                    onPhotoClick={handlePhotoClick}
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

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