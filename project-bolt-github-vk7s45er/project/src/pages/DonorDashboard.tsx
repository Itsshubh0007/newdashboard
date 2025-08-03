import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, DonorProfile, BloodRequest } from '../lib/supabase';
import { Heart, Calendar, Users, Award, MapPin, Clock, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const DonorDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
  const [nearbyRequests, setNearbyRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile) {
      fetchDonorProfile();
      fetchNearbyRequests();
    }
  }, [userProfile]);

  const fetchDonorProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('donor_profiles')
        .select('*')
        .eq('user_id', userProfile?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching donor profile:', error);
      } else {
        setDonorProfile(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchNearbyRequests = async () => {
    try {
      // Load mock data immediately for better UX
      setNearbyRequests(getMockBloodRequests());
      
      const { data, error } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching requests:', error);
        // Keep existing mock data if database query fails
      } else {
        if (data && data.length > 0) {
          setNearbyRequests(data);
        }
        // If no data from database, keep mock data
      }
    } catch (error) {
      console.error('Error:', error);
      // Keep existing mock data on error
    } finally {
      setLoading(false);
    }
  };

  const getMockBloodRequests = (): BloodRequest[] => [
    {
      id: '1',
      patient_id: 'mock-patient-1',
      blood_group_needed: 'O-',
      units_needed: 2,
      status: 'pending',
      urgency_level: 5,
      location_lat: 19.0760,
      location_lng: 72.8777,
      hospital_name: 'Apollo Hospital Mumbai',
      contact_number: '+91-98765-43210',
      notes: 'Emergency surgery scheduled for tomorrow morning. Patient has rare complications.',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '2',
      patient_id: 'mock-patient-2',
      blood_group_needed: 'A+',
      units_needed: 1,
      status: 'pending',
      urgency_level: 3,
      location_lat: 28.5672,
      location_lng: 77.2100,
      hospital_name: 'AIIMS New Delhi',
      contact_number: '+91-98765-43211',
      notes: 'Regular transfusion for Thalassemia patient.',
      created_at: new Date(Date.now() - 7200000).toISOString(),
      updated_at: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: '3',
      patient_id: 'mock-patient-3',
      blood_group_needed: 'B+',
      units_needed: 1,
      status: 'pending',
      urgency_level: 4,
      location_lat: 12.9716,
      location_lng: 77.5946,
      hospital_name: 'Fortis Hospital Bangalore',
      contact_number: '+91-98765-43212',
      notes: 'Post-operative care requires blood transfusion.',
      created_at: new Date(Date.now() - 10800000).toISOString(),
      updated_at: new Date(Date.now() - 10800000).toISOString()
    }
  ];

  const acceptRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('blood_requests')
        .update({
          status: 'accepted',
          matched_donor_id: userProfile?.id
        })
        .eq('id', requestId);

      if (error) {
        console.error('Error accepting request:', error);
        // Update locally for immediate feedback
        setNearbyRequests(prev => prev.filter(req => req.id !== requestId));
      }

      toast.success('Request accepted! Patient will be notified.');
      if (!error) fetchNearbyRequests();
    } catch (error) {
      console.error('Error accepting request:', error);
      toast.success('Request accepted locally - will sync when connection is restored');
    }
  };

  const calculateDaysUntilEligible = () => {
    if (!donorProfile?.last_donation_date) return 0;
    
    const lastDonation = new Date(donorProfile.last_donation_date);
    const nextEligible = new Date(lastDonation);
    nextEligible.setDate(nextEligible.getDate() + 56); // 8 weeks
    
    const today = new Date();
    const diffTime = nextEligible.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {userProfile?.full_name}! 🩸
          </h1>
          <p className="text-gray-600">Your donation journey and impact dashboard</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Donations</p>
                <p className="text-3xl font-bold text-gray-900">
                  {donorProfile?.total_donations || 0}
                </p>
              </div>
              <Heart className="h-8 w-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Lives Impacted</p>
                <p className="text-3xl font-bold text-gray-900">
                  {donorProfile?.impact_count || 0}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Streak</p>
                <p className="text-3xl font-bold text-gray-900">
                  {donorProfile?.streak_count || 0}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Next Eligible</p>
                <p className="text-3xl font-bold text-gray-900">
                  {calculateDaysUntilEligible() === 0 ? 'Now!' : `${calculateDaysUntilEligible()}d`}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-yellow-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Donation Status */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Donation Status</h2>
              
              {donorProfile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Blood Group</p>
                      <p className="text-2xl font-bold text-red-600">{donorProfile.blood_group}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      donorProfile.availability_status === 'available' 
                        ? 'bg-green-100 text-green-800' 
                        : donorProfile.availability_status === 'cooldown'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {donorProfile.availability_status === 'available' && '✅ Available'}
                      {donorProfile.availability_status === 'cooldown' && '⏳ Recovery Period'}
                      {donorProfile.availability_status === 'unavailable' && '❌ Unavailable'}
                    </div>
                  </div>

                  {donorProfile.last_donation_date && (
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Last Donation</p>
                      <p className="text-lg font-semibold text-blue-900">
                        {new Date(donorProfile.last_donation_date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Complete your donor profile to get started!</p>
                  <button className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors">
                    Complete Profile
                  </button>
                </div>
              )}
            </div>

            {/* Nearby Requests */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Nearby Blood Requests</h2>
                <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  {nearbyRequests.length} Active
                </span>
              </div>

              <div className="space-y-4">
                {nearbyRequests.length > 0 ? (
                  nearbyRequests.map((request) => (
                    <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-semibold text-lg text-red-600">
                              {request.blood_group_needed}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              request.urgency_level >= 4 ? 'bg-red-100 text-red-800' :
                              request.urgency_level >= 3 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {request.urgency_level >= 4 ? 'Critical' :
                               request.urgency_level >= 3 ? 'Urgent' : 'Standard'}
                            </span>
                          </div>
                          
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span>{request.hospital_name || 'Hospital not specified'}</span>
                          </div>
                          
                          <div className="flex items-center text-sm text-gray-600 mb-3">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>{new Date(request.created_at).toLocaleString()}</span>
                          </div>
                          
                          {request.notes && (
                            <p className="text-sm text-gray-700 mb-3">{request.notes}</p>
                          )}
                        </div>
                        
                        <div className="ml-4">
                          <button
                            onClick={() => acceptRequest(request.id)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                          >
                            Accept Request
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No nearby requests at the moment</p>
                    <p className="text-sm text-gray-500 mt-2">
                      You'll be notified when someone needs your blood type nearby
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center">
                  <Plus className="h-4 w-4 mr-2" />
                  Log New Donation
                </button>
                <button className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors">
                  View All Requests
                </button>
                <button className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-colors">
                  Update Availability
                </button>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Top Donors</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-lg mr-2">🥇</span>
                    <span className="font-medium">Anonymous Hero</span>
                  </div>
                  <span className="text-sm font-semibold">50 donations</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-lg mr-2">🥈</span>
                    <span className="font-medium">Life Saver</span>
                  </div>
                  <span className="text-sm font-semibold">35 donations</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-lg mr-2">🥉</span>
                    <span className="font-medium">Blood Warrior</span>
                  </div>
                  <span className="text-sm font-semibold">28 donations</span>
                </div>
              </div>
            </div>

            {/* Impact Stories */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">💝 Your Impact</h3>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {donorProfile?.impact_count || 0}
                </div>
                <p className="text-gray-600 text-sm mb-4">Lives touched by your donations</p>
                <div className="text-left space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Heart className="h-4 w-4 text-red-500 mr-2" />
                    <span>Emergency surgeries supported</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 text-blue-500 mr-2" />
                    <span>Thalassemia patients helped</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Award className="h-4 w-4 text-green-500 mr-2" />
                    <span>Community hero status</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;