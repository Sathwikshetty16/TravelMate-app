

const API_BASE_URL = 'http://localhost:8080/api';

class JourneyService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }
    
    async deletePhoto(journeyId, photoId, authenticatedFetch) {
        try {
            console.log('Deleting photo:', photoId, 'from journey:', journeyId);
            
            // Get userId from localStorage
            const userData = JSON.parse(localStorage.getItem('user'));
            const userId = userData?.id;
            
            if (!userId) {
                throw new Error('User ID not found');
            }
            
            console.log('User ID:', userId);
            
            const url = `http://localhost:8080/api/journeys/${journeyId}/photos/${photoId}?userId=${userId}`;
            console.log('Delete request URL:', url);
            
            const response = await authenticatedFetch(url, {
                method: 'DELETE'
            });
            
            console.log('Response status:', response.status);
            
            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }
            
            console.log('Photo deleted successfully');
            return true;
        } catch (error) {
            console.error('Error deleting photo:', error);
            throw error;
        }
    }
    
    async reactToJourney(journeyId, increment, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/${journeyId}/react?increment=${increment}`, {
                method: 'PUT'
            });
            if (!response.ok) {
                throw new Error(`Failed to react to journey: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error reacting to journey:', error);
            throw error;
        }
    }
    
    async deleteJourney(journeyId, userId, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/${journeyId}?userId=${userId}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }
            return true;
        } catch (error) {
            console.error('Error deleting journey:', error);
            throw error;
        }
    }
    
    async getJourneyById(journeyId, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/${journeyId}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch journey: ${response.status} ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching journey by ID:', error);
            throw error;
        }
    }

    async createJourney(journeyData, photos, userId, authFetch) {
        const formData = new FormData();

        // Append basic journey data
        formData.append('title', journeyData.title || '');
        formData.append('location', journeyData.location || '');
        formData.append('description', journeyData.description || '');
        formData.append('userId', userId.toString());

        if (journeyData.startDate) {
            formData.append('startDate', journeyData.startDate);
        }
        if (journeyData.endDate) {
            formData.append('endDate', journeyData.endDate);
        }
        if (journeyData.type) {
            formData.append('travelType', journeyData.type);
        }
        if (journeyData.visibility) {
            formData.append('visibility', journeyData.visibility);
        }
        if (journeyData.tags && journeyData.tags.length > 0) {
            formData.append('tags', journeyData.tags.join(','));
        }

        // Append image files
        if (photos && photos.length > 0) {
            photos.forEach(photo => {
                formData.append('photos', photo);
            });
        }

        try {
            const response = await authFetch(`http://localhost:8080/api/journeys`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const contentType = response.headers.get('content-type');
                let errorMessage = `HTTP ${response.status}`;

                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    errorMessage = errorData.message || JSON.stringify(errorData);
                } else {
                    errorMessage = await response.text();
                }

                throw new Error(errorMessage);
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating journey:', error);
            throw error;
        }
    }

    async getAllJourneys(page = 0, size = 10, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys?page=${page}&size=${size}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch journeys: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching journeys:', error);
            throw error;
        }
    }

    async getUserJourneys(userId, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/user/${userId}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch user journeys: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching user journeys:', error);
            throw error;
        }
    }

    async searchJourneysByLocation(location, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/search/location?location=${encodeURIComponent(location)}`);
            if (!response.ok) {
                throw new Error(`Failed to search journeys by location: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error searching journeys by location:', error);
            throw error;
        }
    }

    async searchJourneysByTag(tag, authFetch) {
        try {
            const response = await authFetch(`http://localhost:8080/api/journeys/search/tag?tag=${encodeURIComponent(tag)}`);
            if (!response.ok) {
                throw new Error(`Failed to search journeys by tag: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error searching journeys by tag:', error);
            throw error;
        }
    }

    async addPhotosToJourney(journeyId, photos, authenticatedFetch) {
        try {
            const formData = new FormData();
            
            // Append photos to FormData
            if (photos && photos.length > 0) {
                photos.forEach(photo => {
                    formData.append('photos', photo);
                });
            }

            const response = await authenticatedFetch(`http://localhost:8080/api/journeys/${journeyId}/photos`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Failed to upload photos: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error adding photos to journey:', error);
            throw error;
        }
    }

    // Utility method to test endpoints
    async testConnection(authenticatedFetch) {
        try {
            console.log('Testing connection to backend...');
            const response = await authenticatedFetch('http://localhost:8080/api/journeys/test');
            if (response.ok) {
                const data = await response.text();
                console.log('Backend connection successful:', data);
                return true;
            } else {
                console.error('Backend connection failed:', response.status);
                return false;
            }
        } catch (error) {
            console.error('Backend connection error:', error);
            return false;
        }
    }
}

const journeyService = new JourneyService();
export default journeyService;