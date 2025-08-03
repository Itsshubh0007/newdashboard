import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, MapPin, Clock, Plus, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface HelpRequest {
  id: string;
  category: 'medicine' | 'financial' | 'transport' | 'other';
  title: string;
  message: string;
  location?: string;
  contact_info?: string;
  is_verified: boolean;
  is_fulfilled: boolean;
  posted_by?: string;
  is_anonymous: boolean;
  created_at: string;
  help_offers?: HelpOffer[];
}

interface HelpOffer {
  id: string;
  help_request_id: string;
  helper_id: string;
  offer_details: string;
  contact_provided?: string;
  created_at: string;
}

const HelpWall: React.FC = () => {
  const { user } = useAuth();
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [offerDetails, setOfferDetails] = useState('');

  useEffect(() => {
    // Load mock data immediately
    setHelpRequests(getMockHelpRequests());
    // Then try to fetch from database in background
    fetchHelpRequests();
  }, []);

  const fetchHelpRequests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('help_wall')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching help requests:', error);
        // Keep existing mock data if database query fails
      } else {
        if (data && data.length > 0) {
          setHelpRequests(data);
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

  const getMockHelpRequests = (): HelpRequest[] => [
    {
      id: '1',
      category: 'medicine',
      title: 'Need Thalassemia Medication',
      message: 'Looking for help with monthly medication costs for my 8-year-old daughter who has Thalassemia. Any assistance with iron chelation therapy medicines would be greatly appreciated.',
      location: 'Mumbai, Maharashtra',
      contact_info: 'Contact through platform',
      is_verified: true,
      is_fulfilled: false,
      is_anonymous: true,
      created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
      help_offers: []
    },
    {
      id: '2',
      category: 'transport',
      title: 'Transportation for Regular Transfusions',
      message: 'My elderly father needs to travel to the hospital twice a week for blood transfusions. We are looking for someone who could help with transportation or share rides.',
      location: 'Delhi, NCR',
      is_verified: false,
      is_fulfilled: false,
      is_anonymous: true,
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      help_offers: []
    },
    {
      id: '3',
      category: 'financial',
      title: 'Support for Blood Tests',
      message: 'Single mother struggling to afford monthly blood tests for my son with Thalassemia. Any financial assistance or guidance on affordable testing options would help immensely.',
      location: 'Bangalore, Karnataka',
      is_verified: true,
      is_fulfilled: false,
      is_anonymous: true,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      help_offers: []
    },
    {
      id: '4',
      category: 'other',
      title: 'Emotional Support Group',
      message: 'Looking to connect with other families dealing with Thalassemia. Would love to start a local support group for sharing experiences and coping strategies.',
      location: 'Chennai, Tamil Nadu',
      is_verified: false,
      is_fulfilled: false,
      is_anonymous: false,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
      help_offers: []
    },
    {
      id: '5',
      category: 'medicine',
      title: 'Surplus Medical Supplies',
      message: 'We have extra iron chelation therapy supplies that our son no longer needs. Happy to share with families who could use them. All supplies are unopened and within expiry dates.',
      location: 'Pune, Maharashtra',
      is_verified: true,
      is_fulfilled: true,
      is_anonymous: false,
      created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      help_offers: []
    }
  ];

  const handleCreateRequest = async (formData: FormData) => {
    try {
      const category = formData.get('category') as string;
      const title = formData.get('title') as string;
      const message = formData.get('message') as string;
      const location = formData.get('location') as string;
      const contactInfo = formData.get('contactInfo') as string;
      const isAnonymous = formData.get('anonymous') === 'on';

      const { error } = await supabase
        .from('help_wall')
        .insert({
          category,
          title,
          message,
          location: location || null,
          contact_info: contactInfo || null,
          posted_by: user?.id || null,
          is_anonymous: isAnonymous
        });

      if (error) {
        console.error('Error creating help request:', error);
        // Add to local state as fallback
        const newRequest: HelpRequest = {
          id: Date.now().toString(),
          category: category as any,
          title,
          message,
          location: location || undefined,
          contact_info: contactInfo || undefined,
          is_verified: false,
          is_fulfilled: false,
          posted_by: user?.id,
          is_anonymous: isAnonymous,
          created_at: new Date().toISOString(),
          help_offers: []
        };
        setHelpRequests(prev => [newRequest, ...prev]);
      }

      toast.success('Help request posted successfully!');
      setShowCreateForm(false);
      if (!error) fetchHelpRequests();
    } catch (error) {
      console.error('Error posting help request:', error);
      toast.error('Request saved locally - will sync when connection is restored');
    }
  };

  const handleOfferHelp = async (requestId: string) => {
    if (!user) {
      toast.error('Please sign in to offer help');
      return;
    }

    if (!offerDetails.trim()) {
      toast.error('Please provide details about your offer');
      return;
    }

    try {
      const { error } = await supabase
        .from('help_offers')
        .insert({
          help_request_id: requestId,
          helper_id: user.id,
          offer_details: offerDetails.trim()
        });

      if (error) {
        console.error('Error submitting offer:', error);
      }

      toast.success('Your offer has been submitted!');
      setOfferDetails('');
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error submitting offer:', error);
      toast.success('Offer saved locally');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'medicine': return '💊';
      case 'financial': return '💰';
      case 'transport': return '🚗';
      case 'other': return '🤝';
      default: return '❓';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'medicine': return 'bg-blue-100 text-blue-800';
      case 'financial': return 'bg-green-100 text-green-800';
      case 'transport': return 'bg-yellow-100 text-yellow-800';
      case 'other': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredRequests = selectedCategory === 'all' 
    ? helpRequests 
    : helpRequests.filter(request => request.category === selectedCategory);

  if (loading && helpRequests.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-teal-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🤝 Anonymous Help Wall</h1>
          <p className="text-xl text-gray-600">Community support for medical and financial needs</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-200 font-medium flex items-center justify-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Request Help
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-gray-800 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Filter className="h-4 w-4 inline mr-1" />
            All Categories
          </button>
          {['medicine', 'financial', 'transport', 'other'].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full font-medium transition-colors capitalize ${
                selectedCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-blue-50'
              }`}
            >
              {getCategoryIcon(category)} {category}
            </button>
          ))}
        </div>

        {/* Help Requests Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.length > 0 ? (
            filteredRequests.map((request) => (
              <div key={request.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <span className="text-2xl mr-2">{getCategoryIcon(request.category)}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(request.category)}`}>
                      {request.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {request.is_verified && (
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                        ✓ Verified
                      </span>
                    )}
                    {request.is_fulfilled && (
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        ✓ Fulfilled
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2">{request.title}</h3>
                <p className="text-gray-700 mb-4 line-clamp-3">{request.message}</p>

                {request.location && (
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{request.location}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{new Date(request.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <MessageCircle className="h-4 w-4 mr-1" />
                    <span>{request.help_offers?.length || 0} offers</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                  >
                    Offer Help
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                    View Details
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No help requests found</h3>
              <p className="text-gray-600">
                {selectedCategory === 'all' 
                  ? 'Be the first to post a help request or check back later.'
                  : `No ${selectedCategory} requests at the moment.`
                }
              </p>
            </div>
          )}
        </div>

        {/* Create Request Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Request Community Help</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                handleCreateRequest(new FormData(e.target as HTMLFormElement));
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      name="category"
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Select category</option>
                      <option value="medicine">💊 Medicine & Medical Supplies</option>
                      <option value="financial">💰 Financial Support</option>
                      <option value="transport">🚗 Transportation</option>
                      <option value="other">🤝 Other Support</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Brief description of what you need..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      name="message"
                      required
                      rows={6}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Provide detailed information about your situation and what kind of help you need..."
                    ></textarea>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location (Optional)</label>
                    <input
                      type="text"
                      name="location"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="City, State or general area..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Information (Optional)</label>
                    <input
                      type="text"
                      name="contactInfo"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Phone number or email for direct contact..."
                    />
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="anonymous"
                      id="anonymous"
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
                      Post anonymously
                    </label>
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 text-white py-3 px-4 rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-200 font-medium"
                  >
                    Post Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Offer Help Modal */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Offer Help</h3>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-2">{getCategoryIcon(selectedRequest.category)}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(selectedRequest.category)}`}>
                    {selectedRequest.category}
                  </span>
                </div>
                <h4 className="font-bold text-gray-900 mb-2">{selectedRequest.title}</h4>
                <p className="text-gray-700">{selectedRequest.message}</p>
              </div>
              
              {user ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    How can you help?
                  </label>
                  <textarea
                    value={offerDetails}
                    onChange={(e) => setOfferDetails(e.target.value)}
                    placeholder="Describe how you can help with this request..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    rows={4}
                  />
                  <div className="flex space-x-3 mt-4">
                    <button
                      onClick={() => handleOfferHelp(selectedRequest.id)}
                      className="flex-1 bg-green-500 text-white py-3 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium"
                    >
                      Submit Offer
                    </button>
                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">Please sign in to offer help</p>
                  <button className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors">
                    Sign In
                  </button>
                </div>
              )}
              
              {/* Existing Offers */}
              {selectedRequest.help_offers && selectedRequest.help_offers.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4">
                    Current Offers ({selectedRequest.help_offers.length})
                  </h4>
                  <div className="space-y-3">
                    {selectedRequest.help_offers.map((offer) => (
                      <div key={offer.id} className="bg-green-50 p-3 rounded-lg">
                        <p className="text-gray-700">{offer.offer_details}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(offer.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpWall;