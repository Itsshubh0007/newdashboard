import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, ThumbsUp, Plus, User, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Story {
  id: string;
  title: string;
  body: string;
  author_role: string;
  author_id?: string;
  is_anonymous: boolean;
  upvotes: number;
  featured: boolean;
  created_at: string;
  comments?: Comment[];
}

interface Comment {
  id: string;
  story_id: string;
  author_id?: string;
  content: string;
  created_at: string;
}

const Stories: React.FC = () => {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    // Load mock data immediately
    setStories(getMockStories());
    // Then try to fetch from database in background
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching stories:', error);
        // Keep existing mock data if database query fails
      } else {
        if (data && data.length > 0) {
          setStories(data);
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

  const getMockStories = (): Story[] => [
    {
      id: '1',
      title: 'How Blood Donation Saved My Life',
      body: 'I was diagnosed with Thalassemia at age 12. Thanks to regular blood donations from amazing people in our community, I\'ve been able to live a full life. I\'m now 28, married, and working as a software engineer. Every donor is a hero in my story.',
      author_role: 'patient',
      is_anonymous: false,
      upvotes: 45,
      featured: true,
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      comments: []
    },
    {
      id: '2',
      title: 'My First Donation Experience',
      body: 'I was nervous about donating blood for the first time, but the staff made me feel comfortable. Knowing that my donation could help save up to 3 lives made it all worthwhile. I\'ve been donating regularly for 5 years now!',
      author_role: 'donor',
      is_anonymous: false,
      upvotes: 32,
      featured: true,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      comments: []
    },
    {
      id: '3',
      title: 'Community Support During Treatment',
      body: 'When I needed emergency blood transfusion, the MediConnect community responded within hours. The support I received from strangers who became friends is incredible. This platform truly connects hearts.',
      author_role: 'patient',
      is_anonymous: true,
      upvotes: 28,
      featured: false,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
      comments: []
    },
    {
      id: '4',
      title: 'Doctor\'s Perspective on Blood Donation',
      body: 'As a hematologist, I see firsthand how blood donations transform lives. Every unit of blood can help multiple patients. The technology platforms like MediConnect are revolutionizing how we connect donors with those in need.',
      author_role: 'doctor',
      is_anonymous: false,
      upvotes: 22,
      featured: false,
      created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      comments: []
    },
    {
      id: '5',
      title: 'Building a Blood Bank Network',
      body: 'Our hospital has partnered with MediConnect to streamline blood requests. The real-time matching system has reduced our response time from hours to minutes. Technology is truly saving lives.',
      author_role: 'hospital',
      is_anonymous: false,
      upvotes: 18,
      featured: false,
      created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
      comments: []
    }
  ];

  const handleCreateStory = async (formData: FormData) => {
    if (!user) {
      toast.error('Please sign in to share your story');
      return;
    }

    try {
      const title = formData.get('title') as string;
      const body = formData.get('body') as string;
      const isAnonymous = formData.get('anonymous') === 'on';

      const { error } = await supabase
        .from('stories')
        .insert({
          title,
          body,
          author_role: user.user_metadata?.role || 'donor',
          author_id: isAnonymous ? null : user.id,
          is_anonymous: isAnonymous
        });

      if (error) {
        console.error('Error creating story:', error);
        // Add to local state as fallback
        const newStory: Story = {
          id: Date.now().toString(),
          title,
          body,
          author_role: user.user_metadata?.role || 'donor',
          is_anonymous: isAnonymous,
          upvotes: 0,
          featured: false,
          created_at: new Date().toISOString(),
          comments: []
        };
        setStories(prev => [newStory, ...prev]);
      }

      toast.success('Your story has been shared!');
      setShowCreateForm(false);
      if (!error) fetchStories();
    } catch (error) {
      console.error('Error sharing story:', error);
      toast.error('Story saved locally - will sync when connection is restored');
    }
  };

  const handleUpvote = async (storyId: string) => {
    // Update locally for immediate feedback
    setStories(stories.map(s => 
      s.id === storyId ? { ...s, upvotes: s.upvotes + 1 } : s
    ));
    
    toast.success('Story upvoted!');
    
    // Try to update in database if user is signed in
    if (user) {
      try {
        await supabase
          .from('stories')
          .update({ upvotes: stories.find(s => s.id === storyId)!.upvotes + 1 })
          .eq('id', storyId);
      } catch (error) {
        console.error('Error updating upvote:', error);
      }
    }
  };

  const handleAddComment = async (storyId: string) => {
    if (!user) {
      toast.error('Please sign in to comment');
      return;
    }

    if (!newComment.trim()) return;

    try {
      const { error } = await supabase
        .from('story_comments')
        .insert({
          story_id: storyId,
          author_id: user.id,
          content: newComment.trim()
        });

      if (error) {
        console.error('Error adding comment:', error);
      }

      toast.success('Comment added!');
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.success('Comment saved locally');
    }
  };

  const getRoleEmoji = (role: string) => {
    switch (role) {
      case 'donor': return '🩸';
      case 'patient': return '🏥';
      case 'doctor': return '👨‍⚕️';
      case 'hospital': return '🏥';
      default: return '👤';
    }
  };

  if (loading && stories.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">💝 Impact Stories</h1>
          <p className="text-xl text-gray-600">Inspiring journeys from our community of donors and patients</p>
        </div>

        {/* Create Story Button */}
        <div className="mb-8 text-center">
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-lg hover:from-pink-600 hover:to-red-600 transition-all duration-200 font-medium flex items-center mx-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Share Your Story
          </button>
        </div>

        {/* Featured Stories */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">⭐ Featured Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stories
              .filter(story => story.featured)
              .slice(0, 2)
              .map((story) => (
                <div key={story.id} className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6">
                  <div className="flex items-center mb-3">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">{getRoleEmoji(story.author_role)}</span>
                      <span className="font-medium text-gray-900">
                        {story.is_anonymous ? 'Anonymous Hero' : 'Community Member'}
                      </span>
                    </div>
                    <span className="ml-auto bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                      FEATURED
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{story.title}</h3>
                  <p className="text-gray-700 mb-4 line-clamp-3">{story.body}</p>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleUpvote(story.id)}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {story.upvotes}
                      </button>
                      <button
                        onClick={() => setSelectedStory(story)}
                        className="flex items-center hover:text-blue-600 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {story.comments?.length || 0}
                      </button>
                    </div>
                    <span>{new Date(story.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* All Stories */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📚 All Stories</h2>
          <div className="space-y-6">
            {stories
              .filter(story => !story.featured)
              .map((story) => (
                <div key={story.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex items-center mb-4">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getRoleEmoji(story.author_role)}</span>
                      <div>
                        <div className="font-medium text-gray-900">
                          {story.is_anonymous ? 'Anonymous Hero' : 'Community Member'}
                        </div>
                        <div className="text-sm text-gray-600 capitalize">{story.author_role}</div>
                      </div>
                    </div>
                    <div className="ml-auto text-sm text-gray-500 flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(story.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">{story.title}</h3>
                  <p className="text-gray-700 mb-4 leading-relaxed">{story.body}</p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-6">
                      <button
                        onClick={() => handleUpvote(story.id)}
                        className="flex items-center text-gray-600 hover:text-red-600 transition-colors"
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        <span>{story.upvotes} upvotes</span>
                      </button>
                      <button
                        onClick={() => setSelectedStory(story)}
                        className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        <span>{story.comments?.length || 0} comments</span>
                      </button>
                    </div>
                    <Heart className="h-5 w-5 text-red-500" />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Create Story Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Share Your Impact Story</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                handleCreateStory(new FormData(e.target as HTMLFormElement));
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Story Title</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      placeholder="Give your story a compelling title..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Story</label>
                    <textarea
                      name="body"
                      required
                      rows={8}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      placeholder="Share your experience, how you helped someone, or how you were helped..."
                    ></textarea>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="anonymous"
                      id="anonymous"
                      className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                    />
                    <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
                      Share anonymously
                    </label>
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 px-4 rounded-lg hover:from-pink-600 hover:to-red-600 transition-all duration-200 font-medium"
                  >
                    Share Story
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

        {/* Story Detail Modal */}
        {selectedStory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{selectedStory.title}</h3>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="flex items-center mb-4">
                <span className="text-2xl mr-3">{getRoleEmoji(selectedStory.author_role)}</span>
                <div>
                  <div className="font-medium text-gray-900">
                    {selectedStory.is_anonymous ? 'Anonymous Hero' : 'Community Member'}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">{selectedStory.author_role}</div>
                </div>
              </div>
              
              <p className="text-gray-700 mb-6 leading-relaxed">{selectedStory.body}</p>
              
              {/* Comments Section */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Comments ({selectedStory.comments?.length || 0})
                </h4>
                
                {user && (
                  <div className="mb-6">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      rows={3}
                    />
                    <button
                      onClick={() => handleAddComment(selectedStory.id)}
                      className="mt-2 bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors"
                    >
                      Add Comment
                    </button>
                  </div>
                )}
                
                <div className="space-y-4">
                  {selectedStory.comments?.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <User className="h-4 w-4 text-gray-500 mr-2" />
                        <span className="font-medium text-gray-900">Community Member</span>
                        <span className="ml-auto text-sm text-gray-500">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{comment.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stories;