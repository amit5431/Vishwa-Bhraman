import React, { useState } from 'react';
import { ItineraryRequest } from '../types';
import { INTEREST_OPTIONS, PACE_OPTIONS, BUDGET_OPTIONS } from '../constants';
import { SparklesIcon } from './icons/SparklesIcon';

interface ItineraryFormProps {
  onSubmit: (request: ItineraryRequest) => void;
  isLoading: boolean;
}

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    const time = `${hour}:00`;
    const ampm = i >= 12 ? 'PM' : 'AM';
    const displayHour = i % 12 === 0 ? 12 : i % 12;
    const displayTime = `${displayHour}:00 ${ampm}`;
    return { value: time, label: displayTime };
});

export const ItineraryForm: React.FC<ItineraryFormProps> = ({ onSubmit, isLoading }) => {
  const [destination, setDestination] = useState('Goa, India');
  const [duration, setDuration] = useState(3);
  const [interests, setInterests] = useState<string[]>(INTEREST_OPTIONS);
  const [pace, setPace] = useState('Moderate');
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('20:00');

  const handleInterestToggle = (interest: string) => {
    setInterests((prev): string[] =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length === 0) {
      alert("Please select at least one interest.");
      return;
    }
    if (startTime >= endTime) {
      alert("End time must be after start time.");
      return;
    }
    onSubmit({ destination, duration, interests, pace, budget, startTime, endTime });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 p-6 md:p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800">Plan Your Perfect Trip</h2>
        <p className="text-gray-500 mt-1">Tell us your preferences and let our AI do the magic!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
          <input
            type="text"
            id="destination"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., Kerala, India"
            required
          />
        </div>
        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">Duration (days)</label>
          <input
            type="number"
            id="duration"
            value={duration}
            onChange={e => setDuration(Math.max(1, parseInt(e.target.value, 10)))}
            min="1"
            max="14"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map(interest => (
            <button
              type="button"
              key={interest}
              onClick={() => handleInterestToggle(interest)}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 ${
                interests.includes(interest)
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Pace</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PACE_OPTIONS.map((option) => (
            <label
              key={option.value}
              htmlFor={`pace-${option.value}`}
              className={`cursor-pointer border rounded-lg p-4 flex flex-col items-center justify-center text-center transition-all duration-200 h-full ${
                pace === option.value
                  ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500'
                  : 'bg-white border-gray-300 hover:border-gray-400'
              }`}
            >
              <input
                type="radio"
                id={`pace-${option.value}`}
                name="pace"
                value={option.value}
                checked={pace === option.value}
                onChange={() => setPace(option.value)}
                className="sr-only"
              />
              <span className="text-3xl" role="img" aria-label={option.title}>{option.icon}</span>
              <span className="block text-sm font-semibold text-gray-800 mt-2">{option.title}</span>
              <span className="block text-xs text-gray-500 mt-1">{option.display}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">Budget</label>
          <select
            id="budget"
            value={budget}
            onChange={e => setBudget(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {BUDGET_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">Daily Start Time</label>
          <select
            id="startTime"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {TIME_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-1">Daily End Time</label>
          <select
            id="endTime"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {TIME_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-green-500 shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400 disabled:cursor-not-allowed disabled:opacity-70 transition-all duration-300 transform hover:-translate-y-1"
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Generating...
          </>
        ) : (
          <>
            <SparklesIcon className="h-5 w-5 mr-2" />
            Generate Itinerary
          </>
        )}
      </button>
    </form>
  );
};


