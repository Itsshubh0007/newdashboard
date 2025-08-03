import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, Shield, Zap, MessageCircle, Map, BarChart3, HelpCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { user, loading } = useAuth();

  const features = [
    {
      icon: <Users className="h-8 w-8 text-red-500" />,
      title: 'Connect Donors & Patients',
      description: 'Real-time matching system for blood donations and medical support',
      link: '/awareness'
    },
    {
      icon: <Shield className="h-8 w-8 text-blue-500" />,
      title: 'Emergency Response',
      description: 'Instant alerts and location-based emergency medical assistance',
      link: '/hospitals'
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-green-500" />,
      title: 'Live Health Tracking',
      description: 'Monitor blood shortages and hospital equipment in real-time',
      link: '/blood-shortage'
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-purple-500" />,
      title: 'AI Health Assistant',
      description: 'Get instant answers about Thalassemia and blood donation',
      link: '/awareness'
    }
  ];

  const publicFeatures = [
    { title: '🧠 Awareness Hub', description: 'Learn about Thalassemia with AI chatbot', link: '/awareness' },
    { title: '🏥 Hospital Equipment Map', description: 'Real-time bed and equipment availability', link: '/hospitals' },
    { title: '🩸 Blood Shortage Heatmap', description: 'Live regional blood needs tracking', link: '/blood-shortage' },
    { title: '🎮 Educational Quiz', description: 'Interactive learning with streaks', link: '/quiz' },
    { title: '💝 Impact Stories', description: 'Inspiring donor and patient journeys', link: '/stories' },
    { title: '🤝 Help Wall', description: 'Community support for medical needs', link: '/help' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-red-500 via-pink-500 to-rose-600 text-white py-20">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <Heart className="h-20 w-20 mx-auto mb-6 animate-pulse" />
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              MediConnect
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
              Bridging the gap between those who need help and those who can help. 
              Emergency medical support, blood donation, and community care - all in one platform.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                <span>Loading...</span>
              </div>
            ) : user ? (
              <Link
                to="/dashboard"
                className="bg-white text-red-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="bg-white text-red-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  Join the Movement
                </Link>
                <Link
                  to="/awareness"
                  className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-red-600 transition-all duration-200 transform hover:scale-105"
                >
                  Learn More
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
            <div className="text-center">
              <div className="text-3xl font-bold">1000+</div>
              <div className="text-red-200">Lives Saved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">500+</div>
              <div className="text-red-200">Active Donors</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">50+</div>
              <div className="text-red-200">Partner Hospitals</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-red-200">Emergency Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How MediConnect Helps</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our comprehensive platform connects the healthcare ecosystem to provide immediate support when it matters most.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="group p-6 bg-gray-50 rounded-2xl hover:bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="mb-4 transform group-hover:scale-110 transition-transform duration-200">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Public Features */}
      <div className="py-20 bg-gradient-to-br from-gray-50 to-red-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Explore Without Signing Up</h2>
            <p className="text-xl text-gray-600">
              Access vital healthcare information and community features right away
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicFeatures.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-red-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-red-600 to-pink-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-6">Ready to Make a Difference?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of donors, patients, and healthcare providers who are creating a stronger, more connected healthcare community.
          </p>
          {!loading && !user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="bg-white text-red-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Start Helping Today
              </Link>
              <Link
                to="/signin"
                className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-red-600 transition-all duration-200 transform hover:scale-105"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;