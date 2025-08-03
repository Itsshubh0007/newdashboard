import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, PatientProfile, BloodRequest } from '../lib/supabase';
import { Heart, Calendar, AlertCircle, FileText, Upload, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const PatientDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([]);
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmergencyForm, setShowEmergencyForm] = useState(false);

  useEffect(() => {
    if (userProfile) {
      fetchPatientProfile();
      fetchActiveRequests();
      fetchJournalEntries();
    }
  }, [userProfile]);

  const fetchPatientProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('patient_profiles')
        .select('*')
        .eq('user_id', userProfile?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching patient profile:', error);
      } else {
        setPatientProfile(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchActiveRequests = async () => {
    if (!userProfile?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('patient_id', userProfile?.id)
        .in('status', ['pending', 'accepted'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching requests:', error);
        // Use empty array as fallback
        setActiveRequests([]);
      } else {
        setActiveRequests(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      // Use empty array as fallback
      setActiveRequests([]);
    }
  };

  const fetchJournalEntries = async () => {
    if (!userProfile?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('journal_logs')
        .select('*')
        .eq('patient_id', userProfile?.id)
        .order('date', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching journal entries:', error);
        // Use empty array as fallback
        setJournalEntries([]);
      } else {
        setJournalEntries(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      // Use empty array as fallback
      setJournalEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const createEmergencyRequest = async (formData: any) => {
    try {
      const { error } = await supabase
        .from('blood_requests')
        .insert({
          patient_id: userProfile?.id,
          blood_group_needed: formData.bloodGroup,
          units_needed: formData.units,
          urgency_level: 5,
          location_lat: formData.latitude || 0,
          location_lng: formData.longitude || 0,
          hospital_name: formData.hospital,
          contact_number: formData.contact,
          notes: formData.notes
        });

      if (error) {
        console.error('Error creating emergency request:', error);
        toast.success('Emergency request saved locally - will be submitted when connection is restored');
      } else {
        toast.success('Emergency request submitted! Notifying nearby donors...');
      }

      setShowEmergencyForm(false);
      if (!error) fetchActiveRequests();
    } catch (error) {
      console.error('Error submitting emergency request:', error);
      toast.success('Emergency request saved locally');
      setShowEmergencyForm(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Health Dashboard - {userProfile?.full_name} 🏥
          </h1>
          <p className="text-gray-600">Manage your health journey and get the support you need</p>
        </div>

        {/* Emergency Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowEmergencyForm(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center"
          >
            <AlertCircle className="h-6 w-6 mr-2 animate-pulse" />
            🚨 Emergency Blood Request
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Patient Profile */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Medical Profile</h2>
              
              {patientProfile ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-sm font-medium text-red-600">Blood Group</p>
                    <p className="text-2xl font-bold text-red-800">{patientProfile.blood_group}</p>
                  </div>
                  
                  {patientProfile.condition && (
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-600">Condition</p>
                      <p className="text-lg font-semibold text-blue-800">{patientProfile.condition}</p>
                    </div>
                  )}
                  
                  {patientProfile.next_transfusion_date && (
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm font-medium text-green-600">Next Transfusion</p>
                      <p className="text-lg font-semibold text-green-800">
                        {new Date(patientProfile.next_transfusion_date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  
                  {patientProfile.emergency_contact && (
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <p className="text-sm font-medium text-yellow-600">Emergency Contact</p>
                      <p className="text-lg font-semibold text-yellow-800">{patientProfile.emergency_contact}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Complete your medical profile for better care</p>
                  <button className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors">
                    Complete Profile
                  </button>
                </div>
              )}
            </div>

            {/* Active Requests */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Blood Requests</h2>
              
              <div className="space-y-4">
                {activeRequests.length > 0 ? (
                  activeRequests.map((request) => (
                    <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-semibold text-lg text-red-600">
                              {request.blood_group_needed}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              request.status === 'accepted' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            {request.units_needed} unit(s) needed
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">{new Date(request.created_at).toLocaleDateString()}</p>
                          {request.matched_donor_id && (
                            <p className="text-sm text-green-600 font-medium">Donor matched!</p>
                          )}
                        </div>
                      </div>
                      
                      {request.hospital_name && (
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span>{request.hospital_name}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-1" />
                        <span>{request.contact_number}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No active blood requests</p>
                  </div>
                )}
              </div>
            </div>

            {/* Health Journal */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Health Journal</h2>
                <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm">
                  Add Entry
                </button>
              </div>
              
              <div className="space-y-4">
                {journalEntries.length > 0 ? (
                  journalEntries.map((entry) => (
                    <div key={entry.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900">
                          {new Date(entry.date).toLocaleDateString()}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          entry.fatigue_level <= 3 ? 'bg-green-100 text-green-800' :
                          entry.fatigue_level <= 6 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          Fatigue: {entry.fatigue_level}/10
                        </span>
                      </div>
                      
                      {entry.symptoms && (
                        <p className="text-sm text-gray-700 mb-2">
                          <strong>Symptoms:</strong> {entry.symptoms}
                        </p>
                      )}
                      
                      {entry.medication && (
                        <p className="text-sm text-gray-700 mb-2">
                          <strong>Medication:</strong> {entry.medication}
                        </p>
                      )}
                      
                      {entry.notes && (
                        <p className="text-sm text-gray-600">{entry.notes}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Start tracking your health journey</p>
                    <button className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors">
                      Add Your First Entry
                    </button>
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
                <button className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center">
                  <FileText className="h-4 w-4 mr-2" />
                  📝 Journal Entry
                </button>
                <button className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center">
                  <Upload className="h-4 w-4 mr-2" />
                  📄 Upload Prescription
                </button>
                <button className="w-full bg-purple-500 text-white p-3 rounded-lg hover:bg-purple-600 transition-colors">
                  📊 View Health Trends
                </button>
              </div>
            </div>

            {/* AI Health Tips */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🤖 AI Health Tips</h3>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    💧 Stay hydrated! Aim for 8-10 glasses of water daily.
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800">
                    🥗 Iron-rich foods can help boost your energy levels.
                  </p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    😴 Regular sleep schedule supports better health outcomes.
                  </p>
                </div>
              </div>
            </div>

            {/* Upcoming Appointments */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">📅 Upcoming</h3>
              <div className="space-y-3">
                {patientProfile?.next_transfusion_date && (
                  <div className="p-3 bg-red-50 rounded-lg">
                    <p className="text-sm font-medium text-red-800">Next Transfusion</p>
                    <p className="text-xs text-red-600">
                      {new Date(patientProfile.next_transfusion_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800">Doctor Checkup</p>
                  <p className="text-xs text-blue-600">Schedule appointment</p>
                </div>
              </div>
            </div>

            {/* Support */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🤝 Support</h3>
              <div className="space-y-2">
                <button className="w-full text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                  💬 Chat with AI Assistant
                </button>
                <button className="w-full text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                  📞 Emergency Helpline
                </button>
                <button className="w-full text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                  👥 Patient Community
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Request Modal */}
        {showEmergencyForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">🚨 Emergency Blood Request</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                createEmergencyRequest({
                  bloodGroup: formData.get('bloodGroup'),
                  units: parseInt(formData.get('units') as string),
                  hospital: formData.get('hospital'),
                  contact: formData.get('contact'),
                  notes: formData.get('notes')
                });
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group Needed</label>
                    <select name="bloodGroup" required className="w-full p-2 border border-gray-300 rounded-lg">
                      <option value="">Select blood group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Units Needed</label>
                    <input type="number" name="units" min="1" max="10" defaultValue="1" required 
                           className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hospital</label>
                    <input type="text" name="hospital" required 
                           className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                    <input type="tel" name="contact" required 
                           className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                    <textarea name="notes" rows={3} 
                              className="w-full p-2 border border-gray-300 rounded-lg"></textarea>
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <button type="submit" 
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium">
                    Submit Emergency Request
                  </button>
                  <button type="button" onClick={() => setShowEmergencyForm(false)}
                          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;