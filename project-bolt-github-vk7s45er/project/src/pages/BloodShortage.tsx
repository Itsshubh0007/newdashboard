import React, { useState, useEffect } from 'react';
import { TrendingDown, TrendingUp, AlertTriangle, MapPin, Droplets } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface BloodShortageData {
  region: string;
  bloodGroup: string;
  shortage: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  lastUpdated: string;
}

const BloodShortage: React.FC = () => {
  const [shortageData, setShortageData] = useState<BloodShortageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('all');

  useEffect(() => {
    fetchShortageData();
  }, []);

  const fetchShortageData = async () => {
    try {
      // Simulate blood shortage data - in real app, this would come from your database
      const mockData: BloodShortageData[] = [
        { region: 'Mumbai', bloodGroup: 'O-', shortage: 85, urgency: 'critical', lastUpdated: new Date().toISOString() },
        { region: 'Mumbai', bloodGroup: 'AB-', shortage: 70, urgency: 'high', lastUpdated: new Date().toISOString() },
        { region: 'Delhi', bloodGroup: 'B-', shortage: 60, urgency: 'high', lastUpdated: new Date().toISOString() },
        { region: 'Bangalore', bloodGroup: 'A-', shortage: 45, urgency: 'medium', lastUpdated: new Date().toISOString() },
        { region: 'Chennai', bloodGroup: 'O+', shortage: 30, urgency: 'medium', lastUpdated: new Date().toISOString() },
        { region: 'Kolkata', bloodGroup: 'AB+', shortage: 25, urgency: 'low', lastUpdated: new Date().toISOString() },
        { region: 'Pune', bloodGroup: 'A+', shortage: 40, urgency: 'medium', lastUpdated: new Date().toISOString() },
        { region: 'Hyderabad', bloodGroup: 'B+', shortage: 55, urgency: 'high', lastUpdated: new Date().toISOString() },
      ];

      setShortageData(mockData);
    } catch (error) {
      console.error('Error fetching shortage data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <TrendingUp className="h-4 w-4" />;
      case 'medium': return <TrendingDown className="h-4 w-4" />;
      default: return <Droplets className="h-4 w-4" />;
    }
  };

  const regions = ['all', ...Array.from(new Set(shortageData.map(item => item.region)))];
  const filteredData = selectedRegion === 'all' 
    ? shortageData 
    : shortageData.filter(item => item.region === selectedRegion);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🩸 Live Blood Shortage Heatmap</h1>
          <p className="text-xl text-gray-600">Real-time regional blood group shortage tracking</p>
        </div>

        {/* Region Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {regions.map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-4 py-2 rounded-full font-medium transition-colors capitalize ${
                selectedRegion === region
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-red-50'
              }`}
            >
              {region === 'all' ? 'All Regions' : region}
            </button>
          ))}
        </div>

        {/* Critical Alerts */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🚨 Critical Shortages</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredData
              .filter(item => item.urgency === 'critical')
              .map((item, index) => (
                <div key={index} className="bg-red-100 border border-red-300 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-red-600 mr-1" />
                      <span className="font-semibold text-red-800">{item.region}</span>
                    </div>
                    <span className="text-2xl font-bold text-red-600">{item.bloodGroup}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-red-700">Shortage: {item.shortage}%</span>
                    <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                      CRITICAL
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Blood Group Heatmap */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📊 Regional Shortage Overview</h2>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Shortage Chart */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Shortage Levels by Blood Group</h3>
                <div className="space-y-3">
                  {bloodGroups.map((bloodGroup) => {
                    const groupData = filteredData.filter(item => item.bloodGroup === bloodGroup);
                    const avgShortage = groupData.length > 0 
                      ? groupData.reduce((sum, item) => sum + item.shortage, 0) / groupData.length 
                      : 0;
                    
                    return (
                      <div key={bloodGroup} className="flex items-center">
                        <div className="w-12 text-sm font-medium text-gray-700">{bloodGroup}</div>
                        <div className="flex-1 mx-3">
                          <div className="bg-gray-200 rounded-full h-4">
                            <div
                              className={`h-4 rounded-full transition-all duration-500 ${
                                avgShortage > 70 ? 'bg-red-500' :
                                avgShortage > 40 ? 'bg-orange-500' :
                                avgShortage > 20 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(avgShortage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="w-12 text-sm font-medium text-gray-700 text-right">
                          {avgShortage.toFixed(0)}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Urgency Levels</h3>
                <div className="space-y-3">
                  <div className="flex items-center p-3 bg-red-50 rounded-lg">
                    <div className="w-4 h-4 bg-red-500 rounded mr-3"></div>
                    <div>
                      <div className="font-medium text-red-800">Critical (70%+)</div>
                      <div className="text-sm text-red-600">Immediate action required</div>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-orange-50 rounded-lg">
                    <div className="w-4 h-4 bg-orange-500 rounded mr-3"></div>
                    <div>
                      <div className="font-medium text-orange-800">High (40-70%)</div>
                      <div className="text-sm text-orange-600">Urgent attention needed</div>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                    <div className="w-4 h-4 bg-yellow-500 rounded mr-3"></div>
                    <div>
                      <div className="font-medium text-yellow-800">Medium (20-40%)</div>
                      <div className="text-sm text-yellow-600">Monitor closely</div>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-green-50 rounded-lg">
                    <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                    <div>
                      <div className="font-medium text-green-800">Low (0-20%)</div>
                      <div className="text-sm text-green-600">Adequate supply</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Shortage Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📋 Detailed Shortage Report</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Region</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Blood Group</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Shortage %</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Urgency</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredData
                  .sort((a, b) => b.shortage - a.shortage)
                  .map((item, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 text-gray-500 mr-2" />
                          {item.region}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-red-600">{item.bloodGroup}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className={`h-2 rounded-full ${
                                item.shortage > 70 ? 'bg-red-500' :
                                item.shortage > 40 ? 'bg-orange-500' :
                                item.shortage > 20 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(item.shortage, 100)}%` }}
                            ></div>
                          </div>
                          <span className="font-medium">{item.shortage}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(item.urgency)}`}>
                          {getUrgencyIcon(item.urgency)}
                          <span className="ml-1 capitalize">{item.urgency}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {new Date(item.lastUpdated).toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-8 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Help Save Lives Today</h2>
          <p className="text-lg mb-6 opacity-90">
            Your blood donation can make the difference between life and death for someone in need.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-red-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors">
              🩸 Become a Donor
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-red-600 transition-colors">
              📍 Find Donation Centers
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodShortage;