import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Bed, Zap, Truck, Phone, Clock, Search, Navigation } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface HospitalEquipment {
  id: string;
  hospital_name: string;
  oxygen_cylinders: number;
  beds_available: number;
  total_beds: number;
  ambulances_available: number;
  total_ambulances: number;
  blood_bank_inventory: any;
  location_lat?: number;
  location_lng?: number;
  contact_number?: string;
  updated_at: string;
}

// Declare Leaflet types for TypeScript
declare global {
  interface Window {
    L: any;
  }
}

const Hospitals: React.FC = () => {
  const [hospitals, setHospitals] = useState<HospitalEquipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapLoaded, setMapLoaded] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    loadLeafletAndInitializeMap();
    fetchHospitals();
    getUserLocation();
  }, []);

  useEffect(() => {
    if (mapLoaded && hospitals.length > 0) {
      updateMapMarkers();
    }
  }, [hospitals, mapLoaded, selectedFilter]);

  const loadLeafletAndInitializeMap = () => {
    // Check if Leaflet is already loaded
    if (window.L) {
      initializeMap();
      return;
    }

    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = () => {
      initializeMap();
    };
    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Default center on India
    const defaultCenter: [number, number] = [20.5937, 78.9629];
    const center = userLocation || defaultCenter;

    const map = window.L.map(mapRef.current).setView(center, userLocation ? 12 : 5);

    // Add OpenStreetMap tiles
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    // Add user location marker if available
    if (userLocation) {
      window.L.marker(userLocation, {
        icon: window.L.divIcon({
          className: 'user-location-marker',
          html: '<div style="background: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        })
      }).addTo(map).bindPopup('Your Location');
    }

    mapInstanceRef.current = map;
    setMapLoaded(true);
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
        },
        (error) => {
          console.log('Geolocation error:', error);
        }
      );
    }
  };

  const fetchHospitals = async () => {
    try {
      const { data, error } = await supabase
        .from('hospital_equipment')
        .select('*')
        .order('hospital_name');

      if (error) {
        console.error('Error fetching hospitals:', error);
      } else {
        // Add some mock hospitals with coordinates for demonstration
        const mockHospitals: HospitalEquipment[] = [
          {
            id: '1',
            hospital_name: 'Apollo Hospital Mumbai',
            oxygen_cylinders: 25,
            beds_available: 15,
            total_beds: 50,
            ambulances_available: 3,
            total_ambulances: 5,
            blood_bank_inventory: { 'O+': 10, 'A+': 8, 'B+': 6, 'AB+': 4 },
            location_lat: 19.0760,
            location_lng: 72.8777,
            contact_number: '+91-22-2692-7777',
            updated_at: new Date().toISOString()
          },
          {
            id: '2',
            hospital_name: 'AIIMS New Delhi',
            oxygen_cylinders: 45,
            beds_available: 8,
            total_beds: 80,
            ambulances_available: 2,
            total_ambulances: 6,
            blood_bank_inventory: { 'O-': 5, 'A-': 3, 'B-': 4, 'AB-': 2 },
            location_lat: 28.5672,
            location_lng: 77.2100,
            contact_number: '+91-11-2658-8500',
            updated_at: new Date().toISOString()
          },
          {
            id: '3',
            hospital_name: 'Fortis Hospital Bangalore',
            oxygen_cylinders: 18,
            beds_available: 22,
            total_beds: 60,
            ambulances_available: 4,
            total_ambulances: 4,
            blood_bank_inventory: { 'O+': 12, 'A+': 9, 'B+': 7, 'AB+': 5 },
            location_lat: 12.9716,
            location_lng: 77.5946,
            contact_number: '+91-80-6621-4444',
            updated_at: new Date().toISOString()
          },
          {
            id: '4',
            hospital_name: 'Christian Medical College Vellore',
            oxygen_cylinders: 32,
            beds_available: 12,
            total_beds: 70,
            ambulances_available: 1,
            total_ambulances: 3,
            blood_bank_inventory: { 'O+': 15, 'A+': 11, 'B+': 8, 'AB+': 6 },
            location_lat: 12.9249,
            location_lng: 79.1353,
            contact_number: '+91-416-228-1000',
            updated_at: new Date().toISOString()
          },
          {
            id: '5',
            hospital_name: 'Tata Memorial Hospital Mumbai',
            oxygen_cylinders: 28,
            beds_available: 5,
            total_beds: 45,
            ambulances_available: 2,
            total_ambulances: 4,
            blood_bank_inventory: { 'O-': 8, 'A-': 6, 'B-': 5, 'AB-': 3 },
            location_lat: 19.0144,
            location_lng: 72.8479,
            contact_number: '+91-22-2417-7000',
            updated_at: new Date().toISOString()
          }
        ];
        
        setHospitals([...mockHospitals, ...(data || [])]);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateMapMarkers = () => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current.removeLayer(marker);
    });
    markersRef.current = [];

    const filteredHospitals = getFilteredHospitals();

    filteredHospitals.forEach(hospital => {
      if (hospital.location_lat && hospital.location_lng) {
        const availabilityStatus = getHospitalStatus(hospital);
        const markerColor = getMarkerColor(availabilityStatus);
        
        const marker = window.L.marker([hospital.location_lat, hospital.location_lng], {
          icon: window.L.divIcon({
            className: 'hospital-marker',
            html: `<div style="background: ${markerColor}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">🏥</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
          })
        }).addTo(mapInstanceRef.current);

        const popupContent = createPopupContent(hospital);
        marker.bindPopup(popupContent);
        
        markersRef.current.push(marker);
      }
    });
  };

  const createPopupContent = (hospital: HospitalEquipment) => {
    const bedsPercentage = hospital.total_beds > 0 ? (hospital.beds_available / hospital.total_beds) * 100 : 0;
    const ambulancePercentage = hospital.total_ambulances > 0 ? (hospital.ambulances_available / hospital.total_ambulances) * 100 : 0;
    
    return `
      <div style="min-width: 250px; font-family: system-ui;">
        <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px; font-weight: bold;">${hospital.hospital_name}</h3>
        
        <div style="margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 14px; color: #374151;">🛏️ Beds</span>
            <span style="font-size: 14px; font-weight: bold; color: ${bedsPercentage > 50 ? '#059669' : bedsPercentage > 20 ? '#d97706' : '#dc2626'};">
              ${hospital.beds_available}/${hospital.total_beds}
            </span>
          </div>
          <div style="background: #e5e7eb; height: 4px; border-radius: 2px;">
            <div style="background: ${bedsPercentage > 50 ? '#10b981' : bedsPercentage > 20 ? '#f59e0b' : '#ef4444'}; height: 4px; border-radius: 2px; width: ${bedsPercentage}%;"></div>
          </div>
        </div>
        
        <div style="margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 14px; color: #374151;">⚡ Oxygen</span>
            <span style="font-size: 14px; font-weight: bold; color: ${hospital.oxygen_cylinders > 20 ? '#059669' : hospital.oxygen_cylinders > 10 ? '#d97706' : '#dc2626'};">
              ${hospital.oxygen_cylinders} cylinders
            </span>
          </div>
        </div>
        
        <div style="margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 14px; color: #374151;">🚑 Ambulances</span>
            <span style="font-size: 14px; font-weight: bold; color: ${ambulancePercentage > 50 ? '#059669' : ambulancePercentage > 20 ? '#d97706' : '#dc2626'};">
              ${hospital.ambulances_available}/${hospital.total_ambulances}
            </span>
          </div>
        </div>
        
        ${hospital.contact_number ? `
          <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
            <a href="tel:${hospital.contact_number}" style="color: #2563eb; text-decoration: none; font-size: 14px;">
              📞 ${hospital.contact_number}
            </a>
          </div>
        ` : ''}
        
        <div style="margin-top: 8px; font-size: 12px; color: #6b7280;">
          Updated: ${new Date(hospital.updated_at).toLocaleTimeString()}
        </div>
      </div>
    `;
  };

  const getHospitalStatus = (hospital: HospitalEquipment) => {
    const bedsAvailable = hospital.total_beds > 0 ? (hospital.beds_available / hospital.total_beds) * 100 : 0;
    const oxygenLevel = hospital.oxygen_cylinders;
    const ambulancesAvailable = hospital.total_ambulances > 0 ? (hospital.ambulances_available / hospital.total_ambulances) * 100 : 0;
    
    if (bedsAvailable > 50 && oxygenLevel > 20 && ambulancesAvailable > 50) return 'good';
    if (bedsAvailable > 20 && oxygenLevel > 10 && ambulancesAvailable > 20) return 'moderate';
    return 'critical';
  };

  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'good': return '#10b981';
      case 'moderate': return '#f59e0b';
      case 'critical': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const searchLocation = async () => {
    if (!searchQuery.trim() || !mapInstanceRef.current) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=in`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        mapInstanceRef.current.setView([parseFloat(lat), parseFloat(lon)], 12);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const getAvailabilityColor = (available: number, total: number) => {
    const percentage = total > 0 ? (available / total) * 100 : 0;
    if (percentage > 50) return 'text-green-600 bg-green-100';
    if (percentage > 20) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getFilteredHospitals = () => {
    return hospitals.filter(hospital => {
      if (selectedFilter === 'beds') return hospital.beds_available > 0;
      if (selectedFilter === 'oxygen') return hospital.oxygen_cylinders > 0;
      if (selectedFilter === 'ambulance') return hospital.ambulances_available > 0;
      return true;
    });
  };

  const filteredHospitals = getFilteredHospitals();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🏥 Hospital Equipment Map</h1>
          <p className="text-xl text-gray-600">Real-time availability of beds, oxygen, and ambulances</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6 max-w-md mx-auto">
          <div className="flex">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
              placeholder="Search for a location in India..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={searchLocation}
              className="bg-blue-500 text-white px-4 py-2 rounded-r-lg hover:bg-blue-600 transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              selectedFilter === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:bg-blue-50'
            }`}
          >
            All Hospitals
          </button>
          <button
            onClick={() => setSelectedFilter('beds')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              selectedFilter === 'beds'
                ? 'bg-green-500 text-white'
                : 'bg-white text-gray-700 hover:bg-green-50'
            }`}
          >
            Available Beds
          </button>
          <button
            onClick={() => setSelectedFilter('oxygen')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              selectedFilter === 'oxygen'
                ? 'bg-yellow-500 text-white'
                : 'bg-white text-gray-700 hover:bg-yellow-50'
            }`}
          >
            Oxygen Available
          </button>
          <button
            onClick={() => setSelectedFilter('ambulance')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              selectedFilter === 'ambulance'
                ? 'bg-red-500 text-white'
                : 'bg-white text-gray-700 hover:bg-red-50'
            }`}
          >
            Ambulances Ready
          </button>
        </div>

        {/* Map Container */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Interactive Hospital Map</h2>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span>Good Availability</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span>Moderate</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span>Critical</span>
              </div>
            </div>
          </div>
          
          <div 
            ref={mapRef} 
            className="w-full h-96 rounded-lg border border-gray-200"
            style={{ minHeight: '400px' }}
          >
            {!mapLoaded && (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                  <p className="text-gray-600">Loading map...</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            <p>📍 Click on hospital markers for detailed information</p>
            <p>🔍 Use the search bar to navigate to specific locations</p>
            {userLocation && <p>📍 Your current location is marked in blue</p>}
          </div>
        </div>

        {/* Hospital Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHospitals.length > 0 ? (
            filteredHospitals.map((hospital) => (
              <div key={hospital.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {hospital.hospital_name}
                    </h3>
                    {hospital.contact_number && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-1" />
                        <span>{hospital.contact_number}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>Updated {new Date(hospital.updated_at).toLocaleTimeString()}</span>
                  </div>
                </div>

                {/* Equipment Status */}
                <div className="space-y-3">
                  {/* Beds */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Bed className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="font-medium text-gray-700">Beds</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-sm font-medium ${
                      getAvailabilityColor(hospital.beds_available, hospital.total_beds)
                    }`}>
                      {hospital.beds_available}/{hospital.total_beds}
                    </div>
                  </div>

                  {/* Oxygen */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Zap className="h-5 w-5 text-yellow-500 mr-2" />
                      <span className="font-medium text-gray-700">Oxygen</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-sm font-medium ${
                      hospital.oxygen_cylinders > 10 ? 'text-green-600 bg-green-100' :
                      hospital.oxygen_cylinders > 5 ? 'text-yellow-600 bg-yellow-100' :
                      'text-red-600 bg-red-100'
                    }`}>
                      {hospital.oxygen_cylinders} cylinders
                    </div>
                  </div>

                  {/* Ambulances */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Truck className="h-5 w-5 text-red-500 mr-2" />
                      <span className="font-medium text-gray-700">Ambulances</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-sm font-medium ${
                      getAvailabilityColor(hospital.ambulances_available, hospital.total_ambulances)
                    }`}>
                      {hospital.ambulances_available}/{hospital.total_ambulances}
                    </div>
                  </div>
                </div>

                {/* Blood Bank Inventory */}
                {hospital.blood_bank_inventory && Object.keys(hospital.blood_bank_inventory).length > 0 && (
                  <div className="mt-4 p-3 bg-red-50 rounded-lg">
                    <h4 className="text-sm font-medium text-red-800 mb-2">Blood Bank</h4>
                    <div className="grid grid-cols-4 gap-2">
                      {Object.entries(hospital.blood_bank_inventory).map(([bloodType, units]) => (
                        <div key={bloodType} className="text-center">
                          <div className="text-xs font-medium text-red-700">{bloodType}</div>
                          <div className="text-sm text-red-600">{units as number}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Location */}
                {hospital.location_lat && hospital.location_lng && (
                  <div className="mt-4 flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-1" />
                    <button
                      onClick={() => {
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView([hospital.location_lat!, hospital.location_lng!], 15);
                        }
                      }}
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      View on Map
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No hospitals found</h3>
              <p className="text-gray-600">
                {selectedFilter === 'all' 
                  ? 'No hospital data available at the moment.'
                  : `No hospitals with available ${selectedFilter} found.`
                }
              </p>
            </div>
          )}
        </div>

        {/* Emergency Notice */}
        <div className="mt-12 bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h3 className="text-lg font-semibold text-red-900 mb-2">🚨 Emergency Notice</h3>
          <p className="text-red-700 mb-4">
            For life-threatening emergencies, call 108 immediately. This map shows general availability and may not reflect real-time emergency capacity.
          </p>
          <button className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium">
            Call Emergency Services: 108
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hospitals;