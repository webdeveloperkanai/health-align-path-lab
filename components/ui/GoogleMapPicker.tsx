import { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api';
import { Search, MapPin, Loader2, Navigation } from 'lucide-react';

const LIBRARIES: ("places")[] = ["places"];

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

const mapContainerStyle = {
    width: '100%',
    height: '100%'
};

const center = {
    lat: 22.5726,
    lng: 88.3639 // Kolkata
};

interface GoogleMapPickerProps {
    initialLat?: number;
    initialLng?: number;
    onLocationSelect: (data: {
        lat: number;
        lng: number;
        address: string;
        city: string;
        district: string;
        state: string;
        pincode: string;
    }) => void;
}

export default function GoogleMapPicker({ initialLat, initialLng, onLocationSelect }: GoogleMapPickerProps) {
    const [markerPos, setMarkerPos] = useState(center);
    const [searchQuery, setSearchQuery] = useState('');
    const [isDetecting, setIsDetecting] = useState(false);
    const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
    const mapRef = useRef<google.maps.Map | null>(null);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: MAP_API_KEY,
        libraries: LIBRARIES
    });

    useEffect(() => {
        if (initialLat && initialLng) {
            setMarkerPos({ lat: Number(initialLat), lng: Number(initialLng) });
        }
    }, [initialLat, initialLng]);

    const onMapLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;
    }, []);

    const extractAddressComponents = (results: google.maps.GeocoderResult[]) => {
        if (!results || results.length === 0) return;

        const result = results[0];
        const formatted_address = result.formatted_address;
        let city = '';
        let district = '';
        let state = '';
        let pincode = '';

        result.address_components.forEach(component => {
            const types = component.types;
            if (types.includes('locality')) {
                city = component.long_name;
            } else if (types.includes('administrative_area_level_2')) {
                district = component.long_name;
            } else if (types.includes('administrative_area_level_1')) {
                state = component.long_name;
            } else if (types.includes('postal_code')) {
                pincode = component.long_name;
            }
        });

        // Fallback for city if locality is missing
        if (!city) {
            const subLocality = result.address_components.find(c => c.types.includes('sublocality_level_1'));
            if (subLocality) city = subLocality.long_name;
        }

        return { formatted_address, city, district, state, pincode };
    };

    const handleLocationSelect = (lat: number, lng: number) => {
        const newPos = { lat, lng };
        setMarkerPos(newPos);

        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: newPos }, (results, status) => {
            if (status === 'OK' && results?.[0]) {
                const details = extractAddressComponents(results);
                if (details) {
                    onLocationSelect({
                        lat,
                        lng,
                        address: details.formatted_address,
                        city: details.city,
                        district: details.district,
                        state: details.state,
                        pincode: details.pincode
                    });
                }
            } else {
                // Fallback if geocoding fails
                onLocationSelect({
                    lat, lng, address: '', city: '', district: '', state: '', pincode: ''
                });
            }
        });
    };

    const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;

        // Robust extraction of lat/lng
        let lat: number, lng: number;

        try {
            const latFn = e.latLng.lat;
            const lngFn = e.latLng.lng;
            lat = typeof latFn === 'function' ? latFn.call(e.latLng) : (latFn as unknown as number);
            lng = typeof lngFn === 'function' ? lngFn.call(e.latLng) : (lngFn as unknown as number);
        } catch (err) {
            console.error("Error extracting lat/lng:", err);
            return;
        }

        console.log('Map Click:', lat, lng);
        handleLocationSelect(lat, lng);
    }, [onLocationSelect]); // Dependency added to prevent stale closure

    const onPlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (place.geometry && place.geometry.location) {
                const lat = place.geometry.location.lat();
                const lng = place.geometry.location.lng();

                setMarkerPos({ lat, lng });
                mapRef.current?.panTo({ lat, lng });
                mapRef.current?.setZoom(17);

                if (place.address_components) {
                    // Reuse the extraction logic but adapt if necessary since PlaceResult structure mimics GeocoderResult mostly for address_components
                    // We need to cast or ensure structure compatibility. 
                    // Fortunately, address_components are same structure.
                    // But we need to wrap it in an array to match the existing helper's signature or just call logic directly.
                    // Let's just create a dummy "GeocoderResult" wrapper or simplify.
                    // Actually, simpler to just access logic here.
                    
                    let city = '';
                    let district = '';
                    let state = '';
                    let pincode = '';

                    place.address_components.forEach(component => {
                        const types = component.types;
                        if (types.includes('locality')) {
                            city = component.long_name;
                        } else if (types.includes('administrative_area_level_2')) {
                            district = component.long_name;
                        } else if (types.includes('administrative_area_level_1')) {
                            state = component.long_name;
                        } else if (types.includes('postal_code')) {
                            pincode = component.long_name;
                        }
                    });

                     // Fallback for city
                    if (!city) {
                        const subLocality = place.address_components.find(c => c.types.includes('sublocality_level_1'));
                        if (subLocality) city = subLocality.long_name;
                    }

                    onLocationSelect({
                        lat,
                        lng,
                        address: place.formatted_address || '',
                        city,
                        district,
                        state,
                        pincode
                    });
                } else {
                     // Just lat/lng update if no details
                     handleLocationSelect(lat, lng);
                }
            } else {
                alert("No details available for input: '" + place.name + "'");
            }
        }
    };

    const onAutocompleteLoad = (newAutocomplete: google.maps.places.Autocomplete) => {
        setAutocomplete(newAutocomplete);
    };

    const detectLocation = () => {
        setIsDetecting(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    setMarkerPos({ lat, lng });
                    mapRef.current?.panTo({ lat, lng });
                    mapRef.current?.setZoom(15);
                    handleLocationSelect(lat, lng);
                    setIsDetecting(false);
                },
                () => {
                    setIsDetecting(false);
                    alert("Unable to retrieve location");
                }
            );
        } else {
            setIsDetecting(false);
            alert("Geolocation not supported");
        }
    };

    if (!isLoaded) {
        return (
            <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center rounded-xl">
                <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={markerPos}
                zoom={15}
                onLoad={onMapLoad}
                onClick={onMapClick}
                options={{
                    disableDefaultUI: true,
                    zoomControl: false,
                    streetViewControl: false,
                    mapTypeControl: false
                }}
            >
                <Marker
                    position={markerPos}
                    draggable={true}
                    onDragEnd={(e) => {
                        if (e.latLng) {
                            handleLocationSelect(e.latLng.lat(), e.latLng.lng());
                        }
                    }}
                />
            </GoogleMap>

            {/* Controls Overlay */}
            <div className="absolute top-2 left-2 right-2 flex flex-col space-y-2 z-10">
                <Autocomplete
                    onLoad={onAutocompleteLoad}
                    onPlaceChanged={onPlaceChanged}
                >
                    <div className="relative w-full">
                        <input
                            type="text"
                            placeholder="Search for your shop location..."
                            className="w-full bg-white border border-gray-300 shadow-md rounded-xl px-4 py-3 text-sm font-semibold text-gray-900 placeholder:text-gray-500 pl-10 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            style={{ color: '#000000' }} // Explicit color safety
                        />
                        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
                    </div>
                </Autocomplete>
            </div>

            <button
                onClick={detectLocation}
                className="absolute bottom-2 right-2 p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
                title="Detect Location"
            >
                <Navigation className={`w-4 h-4 text-primary-600 ${isDetecting ? 'animate-pulse' : ''}`} />
            </button>
        </div>
    );
}
