import React, { useState } from 'react';
import { Header } from './components/Header';
import { ItineraryForm } from './components/ItineraryForm';
import { ItineraryDisplay } from './components/ItineraryDisplay';
import { LoadingIndicator } from './components/LoadingIndicator';
import { Itinerary, ItineraryRequest } from './types';
import { generateItinerary } from './services/geminiService';
import { GlobeIcon } from './components/icons/GlobeIcon';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (request: ItineraryRequest) => {
    setIsLoading(true);
    setError(null);
    setItinerary(null);
    try {
      const result = await generateItinerary(request);
      setItinerary(result);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const WelcomeScreen = () => (
    <div className="text-center p-8 mt-12 bg-white rounded-2xl shadow-lg border border-gray-100">
        <GlobeIcon className="mx-auto h-16 w-16 text-blue-500" />
        <h2 className="mt-4 text-2xl font-bold text-gray-800">Welcome to Your AI Travel Planner</h2>
        <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
            Ready for an unforgettable journey? Fill out the form above to generate a personalized, hyper-efficient itinerary designed just for you. From hidden gems to must-see landmarks, your next adventure starts here.
        </p>
    </div>
  );

  return (
    <div className="min-h-screen font-sans text-gray-900">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          <ItineraryForm onSubmit={handleFormSubmit} isLoading={isLoading} />

          {error && (
            <div className="mt-8 p-4 bg-red-100 border border-red-300 text-red-800 rounded-lg text-center">
              <p className="font-semibold">Oops! Something went wrong.</p>
              <p>{error}</p>
            </div>
          )}

          {isLoading && <LoadingIndicator />}

          {!isLoading && !itinerary && !error && <WelcomeScreen />}
          
          {itinerary && <ItineraryDisplay itinerary={itinerary} />}
        </div>
      </main>
      <footer className="text-center py-6 text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} Bharat Bhraman AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;