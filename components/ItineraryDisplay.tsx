import React, { useState, useEffect, useRef } from 'react';
import { Itinerary, DayPlan, Activity } from '../types';
import { MapPinIcon } from './icons/MapPinIcon';
import { SunIcon } from './icons/SunIcon';
import { RestaurantIcon } from './icons/RestaurantIcon';
import { CarIcon } from './icons/CarIcon';
import { CameraIcon } from './icons/CameraIcon';
import { ClockIcon } from './icons/ClockIcon';
import { RouteIcon } from './icons/RouteIcon';
import { MapDisplay, MapRef } from './MapDisplay';
import { LocalInsightsDisplay } from './LocalInsightsDisplay';
import { generateAudioGuideScript } from '../services/geminiService';
import { HeadphonesIcon } from './icons/HeadphonesIcon';
import { PlayCircleIcon } from './icons/PlayCircleIcon';
import { PauseCircleIcon } from './icons/PauseCircleIcon';
import { StopIcon } from './icons/StopIcon';


type AudioGuideState = {
    activityId: string | null;
    status: 'stopped' | 'loading' | 'playing' | 'paused';
};

const getActivityId = (day: number, activityIndex: number) => `day-${day}-activity-${activityIndex}`;

const ActivityIcon: React.FC<{ type: Activity['type'] }> = ({ type }) => {
  switch (type) {
    case 'activity':
      return <CameraIcon className="h-5 w-5 text-blue-500" />;
    case 'meal':
      return <RestaurantIcon className="h-5 w-5 text-green-500" />;
    case 'travel':
      return <CarIcon className="h-5 w-5 text-yellow-500" />;
    default:
      return <MapPinIcon className="h-5 w-5 text-gray-400" />;
  }
};

const ActivityCard: React.FC<{
  activity: Activity;
  activityId: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSelect: () => void;
  isHovered: boolean;
  isSelected: boolean;
  audioGuide: AudioGuideState;
  onRequestAudio: (activityId: string, poiName: string) => void;
  onPlayPauseAudio: () => void;
  onStopAudio: () => void;
}> = ({ activity, activityId, onMouseEnter, onMouseLeave, onSelect, isHovered, isSelected, audioGuide, onRequestAudio, onPlayPauseAudio, onStopAudio }) => {
  const travelCardClasses = `p-3 rounded-lg transition-all duration-200 ${
    isSelected || isHovered ? 'bg-blue-100' : ''
  }`;
  
  const activityCardClasses = `flex items-start space-x-4 p-3 rounded-lg transition-all duration-200 cursor-pointer ${
    isSelected ? 'bg-blue-200 ring-2 ring-blue-400' : isHovered ? 'bg-blue-100' : 'bg-white'
  }`;
  
  const isCurrentAudio = audioGuide.activityId === activityId;

  if (activity.type === 'travel') {
    return (
      <div 
        className={travelCardClasses}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={onSelect}
      >
        <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-gray-200">
                <CarIcon className="h-5 w-5 text-gray-600" />
            </div>
            <div>
                <p className="font-semibold text-gray-700">{activity.poiName}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-600">
                    {activity.durationText && (
                        <span className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-1.5 text-gray-500" />
                            {activity.durationText}
                        </span>
                    )}
                    {activity.distanceText && (
                        <span className="flex items-center">
                            <RouteIcon className="h-4 w-4 mr-1.5 text-gray-500" />
                            {activity.distanceText}
                        </span>
                    )}
                </div>
                {activity.modeOfTransport && (
                    <p className="text-xs text-gray-500 mt-2">
                        Suggested: {activity.modeOfTransport}
                    </p>
                )}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={activityCardClasses}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onSelect}
    >
      <div className="mt-1 flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
        <ActivityIcon type={activity.type} />
      </div>
      <div className="flex-1">
        <p className="font-bold text-gray-800">{activity.poiName}</p>
        <p className="text-sm font-medium text-blue-600">{activity.time}</p>
        <p className="text-gray-600 mt-1">{activity.description}</p>
        
        {/* FIX: Removed redundant `activity.type !== 'travel'` check which caused a TypeScript error. The component logic already ensures this section is only rendered for non-travel activities. */}
        <div className="mt-3 pt-3 border-t border-gray-200">
            {(!isCurrentAudio || audioGuide.status === 'stopped') && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onRequestAudio(activityId, activity.poiName);
                    }}
                    className="flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                    aria-label={`Play audio guide for ${activity.poiName}`}
                >
                    <HeadphonesIcon className="h-5 w-5 mr-2" />
                    Live Audio Guide
                </button>
            )}

            {isCurrentAudio && audioGuide.status === 'loading' && (
                <div className="flex items-center text-sm font-semibold text-gray-500">
                    <svg className="animate-spin h-5 w-5 mr-2 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Audio...
                </div>
            )}
            
            {isCurrentAudio && (audioGuide.status === 'playing' || audioGuide.status === 'paused') && (
                <div className="flex items-center space-x-4">
                    <p className="text-sm font-semibold text-blue-700">Audio Guide</p>
                    <button 
                        onClick={(e) => {e.stopPropagation(); onPlayPauseAudio();}} 
                        className="text-blue-600 hover:text-blue-800"
                        aria-label={audioGuide.status === 'playing' ? 'Pause audio guide' : 'Play audio guide'}
                    >
                        {audioGuide.status === 'playing' ? <PauseCircleIcon className="h-7 w-7" /> : <PlayCircleIcon className="h-7 w-7" />}
                    </button>
                     <button 
                        onClick={(e) => {e.stopPropagation(); onStopAudio();}} 
                        className="text-gray-500 hover:text-gray-700"
                        aria-label="Stop audio guide"
                    >
                        <StopIcon className="h-6 w-6" />
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const DayCard: React.FC<{
    dayPlan: DayPlan;
    onActivityHover: (id: string | null) => void;
    onActivitySelect: (id: string) => void;
    hoveredActivityId: string | null;
    selectedActivityId: string | null;
    setActivityRef: (id: string, element: HTMLDivElement | null) => void;
    audioGuide: AudioGuideState;
    onRequestAudio: (activityId: string, poiName: string) => void;
    onPlayPauseAudio: () => void;
    onStopAudio: () => void;
}> = ({ dayPlan, onActivityHover, onActivitySelect, hoveredActivityId, selectedActivityId, setActivityRef, audioGuide, onRequestAudio, onPlayPauseAudio, onStopAudio }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
    <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
            <SunIcon className="h-7 w-7 text-yellow-500 mr-3 flex-shrink-0" />
            <div>
                <h3 className="text-xl font-bold text-gray-800">Day {dayPlan.day}</h3>
                <p className="text-blue-600 font-semibold">{dayPlan.theme}</p>
            </div>
        </div>
        {dayPlan.startTime && dayPlan.endTime && (
            <div className="flex-shrink-0 flex items-center bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                <ClockIcon className="h-4 w-4 mr-1.5" />
                <span>{dayPlan.startTime} - {dayPlan.endTime}</span>
            </div>
        )}
    </div>
    <div className="space-y-2 border-l-2 border-blue-200 ml-3 pl-8">
      {dayPlan.activities.map((activity, index) => {
        const activityId = getActivityId(dayPlan.day, index);
        return (
            <div
                key={activityId}
                id={activityId}
                className="relative"
                ref={(el) => setActivityRef(activityId, el)}
            >
                {activity.type !== 'travel' &&
                    <div className="absolute -left-[38px] top-6 h-4 w-4 rounded-full bg-blue-500 border-4 border-white"></div>
                }
                <ActivityCard
                    activity={activity}
                    activityId={activityId}
                    onMouseEnter={() => onActivityHover(activityId)}
                    onMouseLeave={() => onActivityHover(null)}
                    onSelect={() => onActivitySelect(activityId)}
                    isHovered={hoveredActivityId === activityId}
                    isSelected={selectedActivityId === activityId}
                    audioGuide={audioGuide}
                    onRequestAudio={onRequestAudio}
                    onPlayPauseAudio={onPlayPauseAudio}
                    onStopAudio={onStopAudio}
                />
            </div>
        )
      })}
    </div>
  </div>
);


export const ItineraryDisplay: React.FC<{ itinerary: Itinerary }> = ({ itinerary }) => {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [hoveredActivityId, setHoveredActivityId] = useState<string | null>(null);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [audioGuide, setAudioGuide] = useState<AudioGuideState>({ activityId: null, status: 'stopped' });
  
  const mapRef = useRef<MapRef>(null);
  const activityRefs = useRef(new Map<string, HTMLElement>());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const isScrollingProgrammatically = useRef(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const currentAudioRequestId = useRef<string | null>(null);

  const handleStopAudio = () => {
    currentAudioRequestId.current = null;
    window.speechSynthesis.cancel();
    setAudioGuide({ activityId: null, status: 'stopped' });
  };

  const handlePlayPauseAudio = () => {
    if (audioGuide.status === 'playing') {
      window.speechSynthesis.pause();
      setAudioGuide(prev => ({ ...prev, status: 'paused' }));
    } else if (audioGuide.status === 'paused') {
      window.speechSynthesis.resume();
      setAudioGuide(prev => ({ ...prev, status: 'playing' }));
    }
  };
  
  const handleRequestAudio = async (activityId: string, poiName: string) => {
    // Set this as the current request, invalidating any previous requests that are still loading.
    currentAudioRequestId.current = activityId;

    // Stop any speech that is currently active or queued.
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
    }
    
    setAudioGuide({ activityId, status: 'loading' });

    try {
      const script = await generateAudioGuideScript(poiName, itinerary.destination);

      // After fetching, check if this is still the active request.
      // If not, the user has clicked another button in the meantime.
      if (currentAudioRequestId.current !== activityId) {
        return; // Discard result and do nothing.
      }

      const utterance = new SpeechSynthesisUtterance(script);
      utteranceRef.current = utterance;

      utterance.onend = () => {
        // Only reset to stopped if the utterance that ended is the currently active one.
        if (currentAudioRequestId.current === activityId) {
            setAudioGuide({ activityId: null, status: 'stopped' });
            currentAudioRequestId.current = null;
        }
      };
      
      utterance.onerror = (event) => {
        // The Speech Synthesis API may fire an "interrupted" error when speech is
        // intentionally cancelled. This is expected behavior when we are stopping one
        // audio guide to start another. We can safely ignore this specific error.
        // For any other error, we'll log it for debugging but won't change state,
        // as that could conflict with a subsequent user action.
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          console.error("Speech synthesis error:", event.error);
        }
      };

      window.speechSynthesis.speak(utterance);
      setAudioGuide({ activityId, status: 'playing' });

    } catch (error) {
      console.error("Failed to generate or play audio guide:", error);
      // Only show an error if this request hasn't been superseded.
      if (currentAudioRequestId.current === activityId) {
          alert("Sorry, the audio guide could not be loaded at this time.");
          setAudioGuide({ activityId: null, status: 'stopped' });
          currentAudioRequestId.current = null;
      }
    }
  };
  
  // Cleanup speech synthesis on component unmount or itinerary change
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [itinerary]);

  const setActivityRef = (id: string, element: HTMLElement | null) => {
    if (element) {
      activityRefs.current.set(id, element);
    } else {
      activityRefs.current.delete(id);
    }
  };

  // Scroll list to selected activity
  useEffect(() => {
    if (selectedActivityId && activityRefs.current.has(selectedActivityId)) {
      isScrollingProgrammatically.current = true;
      activityRefs.current.get(selectedActivityId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      // Set a timeout to re-enable scroll-panning after the programmatic scroll finishes
      setTimeout(() => {
        isScrollingProgrammatically.current = false;
      }, 1000);
    }
  }, [selectedActivityId]);

  const filteredDayPlans = activeDay === null 
    ? itinerary.itinerary 
    : itinerary.itinerary.filter(d => d.day === activeDay);

  // Intersection Observer for scroll-panning
  useEffect(() => {
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      if (isScrollingProgrammatically.current) return;

      const intersectingEntries = entries.filter(e => e.isIntersecting);
      if (intersectingEntries.length > 0) {
        // Find entry closest to the center of the scroll container
        intersectingEntries.sort((a, b) => {
          const aCenter = Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - window.innerHeight / 2);
          const bCenter = Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - window.innerHeight / 2);
          return aCenter - bCenter;
        });
        const centralActivityId = intersectingEntries[0].target.id;
        mapRef.current?.panToActivity(centralActivityId);
      }
    };

    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(observerCallback, {
      root: scrollContainerRef.current,
      rootMargin: '-40% 0px -40% 0px', // Observe a band in the middle of the scroll area
      threshold: 0.1,
    });

    const currentRefs = activityRefs.current;
    currentRefs.forEach(el => observer.current?.observe(el));

    return () => currentRefs.forEach(el => observer.current?.unobserve(el));
  }, [itinerary, activeDay, filteredDayPlans]);

  const handleActivitySelect = (id: string) => {
    setSelectedActivityId(id);
    mapRef.current?.panToActivity(id, true);
  };
  
  return (
    <div className="mt-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Custom Itinerary</h2>
        <p className="mt-2 text-xl text-gray-600">
          An AI-crafted adventure to <span className="font-bold text-blue-600">{itinerary.destination}</span> for {itinerary.duration} days.
        </p>
      </div>

      <div className="mb-8">
        <LocalInsightsDisplay insights={itinerary.localInsights} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-9 gap-8 items-start">
        {/* Left Panel: Itinerary Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-2 rounded-xl shadow-md border border-gray-100 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveDay(null)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeDay === null ? 'bg-blue-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              All Days
            </button>
            {itinerary.itinerary.map(day => (
              <button
                key={day.day}
                onClick={() => setActiveDay(day.day)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeDay === day.day ? 'bg-blue-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                Day {day.day}
              </button>
            ))}
          </div>
          
          <div ref={scrollContainerRef} className="space-y-6 max-h-[calc(100vh-12rem)] overflow-y-auto pr-2">
            {filteredDayPlans.map(dayPlan => (
              <DayCard 
                key={dayPlan.day} 
                dayPlan={dayPlan}
                hoveredActivityId={hoveredActivityId}
                onActivityHover={setHoveredActivityId}
                selectedActivityId={selectedActivityId}
                onActivitySelect={handleActivitySelect}
                setActivityRef={setActivityRef}
                audioGuide={audioGuide}
                onRequestAudio={handleRequestAudio}
                onPlayPauseAudio={handlePlayPauseAudio}
                onStopAudio={handleStopAudio}
              />
            ))}
          </div>
        </div>

        {/* Right Panel: Map */}
        <div className="lg:col-span-4 h-[60vh] lg:sticky lg:top-8 lg:h-[calc(100vh-6rem)]">
          <MapDisplay 
            ref={mapRef}
            itinerary={itinerary} 
            activeDay={activeDay} 
            hoveredActivityId={hoveredActivityId}
            selectedActivityId={selectedActivityId}
            onActivityHover={setHoveredActivityId}
            onActivitySelect={handleActivitySelect}
          />
        </div>
      </div>
    </div>
  );
};
