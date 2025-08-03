import React, { useState } from 'react';
import { MessageCircle, BookOpen, Download, HelpCircle, Send, Bot } from 'lucide-react';
import toast from 'react-hot-toast';

const Awareness: React.FC = () => {
  const [chatMessages, setChatMessages] = useState([
    { id: 1, type: 'bot', message: 'Hello! I\'m your AI health assistant. Ask me anything about Thalassemia, blood donation, or general health questions. How can I help you today?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const faqs = [
    {
      question: 'What is Thalassemia?',
      answer: 'Thalassemia is an inherited blood disorder that causes your body to have less hemoglobin than normal. Hemoglobin enables red blood cells to carry oxygen.'
    },
    {
      question: 'How often can I donate blood?',
      answer: 'You can donate whole blood every 56 days (8 weeks). Platelet donations can be made every 7 days, up to 24 times per year.'
    },
    {
      question: 'What are the symptoms of Thalassemia?',
      answer: 'Common symptoms include fatigue, weakness, pale or yellowish skin, facial bone deformities, slow growth, and abdominal swelling.'
    },
    {
      question: 'Is blood donation safe?',
      answer: 'Yes, blood donation is very safe. New, sterile equipment is used for each donor, and trained medical professionals oversee the process.'
    }
  ];

  const mythsFacts = [
    {
      myth: 'Blood donation makes you weak',
      fact: 'Your body quickly replaces the donated blood volume within 24-48 hours. Most people feel fine after donating.'
    },
    {
      myth: 'People with Thalassemia can\'t live normal lives',
      fact: 'With proper treatment and care, many people with Thalassemia live full, productive lives.'
    },
    {
      myth: 'You can catch diseases from donating blood',
      fact: 'It\'s impossible to catch diseases from donating blood as only new, sterile equipment is used.'
    }
  ];

  const guides = [
    { title: 'Thalassemia Management Guide', description: 'Complete guide for patients and families', icon: '📋' },
    { title: 'Blood Donation Preparation', description: 'How to prepare for your donation', icon: '🩸' },
    { title: 'Nutrition for Thalassemia', description: 'Dietary guidelines and recommendations', icon: '🥗' },
    { title: 'Emergency Response Plan', description: 'What to do in medical emergencies', icon: '🚨' }
  ];

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    const userMessage = { id: Date.now(), type: 'user', message: userInput };
    setChatMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        'Thalassemia is a genetic blood disorder that affects hemoglobin production. Would you like to know more about treatment options?',
        'Blood donation is generally safe for healthy adults. The process takes about 10-15 minutes and helps save lives.',
        'Regular blood transfusions and iron chelation therapy are common treatments for severe Thalassemia.',
        'Maintaining a healthy diet with adequate folate and avoiding iron supplements (unless prescribed) is important for Thalassemia patients.',
        'If you have specific symptoms or concerns, it\'s best to consult with a healthcare professional.'
      ];
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: responses[Math.floor(Math.random() * responses.length)]
      };
      
      setChatMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const downloadGuide = (guideName: string) => {
    toast.success(`Downloading ${guideName}...`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🧠 Awareness Hub</h1>
          <p className="text-xl text-gray-600">Learn, ask questions, and get reliable health information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* AI Chatbot */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <div className="flex items-center mb-4">
                <Bot className="h-6 w-6 text-blue-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">AI Health Assistant</h2>
              </div>
              
              <div className="h-96 overflow-y-auto border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`mb-4 flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.type === 'user' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-white border border-gray-200'
                    }`}>
                      <p className="text-sm">{msg.message}</p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask about Thalassemia, blood donation, symptoms..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Myths vs Facts */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">🔍 Myths vs Facts</h2>
              <div className="space-y-6">
                {mythsFacts.map((item, index) => (
                  <div key={index} className="border-l-4 border-red-500 pl-4">
                    <div className="mb-2">
                      <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">MYTH</span>
                      <p className="text-gray-700 mt-1">{item.myth}</p>
                    </div>
                    <div>
                      <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">FACT</span>
                      <p className="text-gray-700 mt-1">{item.fact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* FAQs */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <HelpCircle className="h-5 w-5 text-green-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Frequently Asked Questions</h3>
              </div>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <details key={index} className="group">
                    <summary className="cursor-pointer text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors">
                      {faq.question}
                    </summary>
                    <p className="mt-2 text-sm text-gray-600 pl-4">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>

            {/* Downloadable Guides */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Download className="h-5 w-5 text-purple-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Downloadable Guides</h3>
              </div>
              <div className="space-y-3">
                {guides.map((guide, index) => (
                  <button
                    key={index}
                    onClick={() => downloadGuide(guide.title)}
                    className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start">
                      <span className="text-2xl mr-3">{guide.icon}</span>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{guide.title}</p>
                        <p className="text-xs text-gray-600">{guide.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors text-sm">
                  📚 Browse All Resources
                </button>
                <button className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-colors text-sm">
                  🩸 Find Blood Donors
                </button>
                <button className="w-full bg-purple-500 text-white p-3 rounded-lg hover:bg-purple-600 transition-colors text-sm">
                  🏥 Locate Hospitals
                </button>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-red-900 mb-2">🚨 Emergency</h3>
              <p className="text-sm text-red-700 mb-3">
                For medical emergencies, contact your healthcare provider or emergency services immediately.
              </p>
              <button className="w-full bg-red-600 text-white p-3 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                Emergency Helpline: 108
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Awareness;