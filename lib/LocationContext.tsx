import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface LocationData {
    latitude: number | null;
    longitude: number | null;
    city: string | null;
    loading: boolean;
    error: string | null;
    permissionGranted: boolean;
}

interface LocationContextType extends LocationData {
    requestLocation: () => void;
    setManualLocation: (lat: number, lng: number, city: string) => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const useLocation = () => {
    const context = useContext(LocationContext);
    if (!context) {
        throw new Error('useLocation must be used within LocationProvider');
    }
    return context;
};

interface LocationProviderProps {
    children: ReactNode;
}

export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
    const [location, setLocation] = useState<LocationData>({
        latitude: null,
        longitude: null,
        city: null,
        loading: true,
        error: null,
        permissionGranted: false,
    });

    const reverseGeocode = async (lat: number, lng: number) => {
        try {
            // Use our own API route to avoid CORS issues
            const response = await fetch(
                `/api/geocode?lat=${lat}&lng=${lng}`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch location');
            }

            const data = await response.json();
            return data.city || 'Raiganj';
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            // Return default city on error
            return 'Raiganj';
        }
    };

    const requestLocation = () => {
        if (!navigator.geolocation) {
            setLocation(prev => ({
                ...prev,
                loading: false,
                error: 'Geolocation is not supported by your browser',
            }));
            return;
        }

        setLocation(prev => ({ ...prev, loading: true, error: null }));

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const city = await reverseGeocode(latitude, longitude);

                setLocation({
                    latitude,
                    longitude,
                    city,
                    loading: false,
                    error: null,
                    permissionGranted: true,
                });
            },
            (error) => {
                let errorMessage = 'Unable to get location';

                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out';
                        break;
                }

                setLocation(prev => ({
                    ...prev,
                    loading: false,
                    error: errorMessage,
                    permissionGranted: false,
                }));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };

    const setManualLocation = (lat: number, lng: number, city: string) => {
        setLocation({
            latitude: lat,
            longitude: lng,
            city,
            loading: false,
            error: null,
            permissionGranted: true,
        });
    };

    // Request location on mount
    useEffect(() => {
        requestLocation();
    }, []);

    return (
        <LocationContext.Provider
            value={{
                ...location,
                requestLocation,
                setManualLocation,
            }}
        >
            {children}
        </LocationContext.Provider>
    );
};
