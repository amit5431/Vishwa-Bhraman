import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Itinerary, Activity } from '../types';

// Since we can't use a bundler to import leaflet types, we declare the L global
declare const L: any;

export interface MapRef {
  panToActivity: (activityId: string, withZoom?: boolean) => void;
}

interface MapDisplayProps {
  itinerary: Itinerary;
  activeDay: number | null; // null for all days
  hoveredActivityId: string | null;
  selectedActivityId: string | null;
  onActivityHover: (activityId: string | null) => void;
  onActivitySelect: (activityId: string) => void;
}

const dayColors = [
    '#3b82f6', // blue-500
    '#22c55e', // green-500
    '#ef4444', // red-500
    '#eab308', // yellow-500
    '#a855f7', // purple-500
    '#f97316', // orange-500
    '#ec4899', // pink-500
];

const getActivityId = (day: number, activityIndex: number) => `day-${day}-activity-${activityIndex}`;

export const MapDisplay = forwardRef<MapRef, MapDisplayProps>(({ itinerary, activeDay, hoveredActivityId, selectedActivityId, onActivityHover, onActivitySelect }, ref) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const polylinesRef = useRef<any[]>([]);

  useImperativeHandle(ref, () => ({
    panToActivity: (activityId, withZoom = false) => {
      if (!mapRef.current || !markersRef.current[activityId]) return;
      
      const marker = markersRef.current[activityId];
      const latLng = marker.getLatLng();

      if (withZoom) {
          mapRef.current.setView(latLng, 15, { animate: true, duration: 0.5 });
      } else {
          mapRef.current.panTo(latLng, { animate: true, duration: 0.5 });
      }
    }
  }));

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    Object.values(markersRef.current).forEach(marker => marker.remove());
    polylinesRef.current.forEach(polyline => polyline.remove());
    markersRef.current = {};
    polylinesRef.current = [];

    const allPoints: [number, number][] = [];

    itinerary.itinerary.forEach(dayPlan => {
      const dayPoints: [number, number][] = [];
      const color = dayColors[(dayPlan.day - 1) % dayColors.length];

      dayPlan.activities.forEach((activity, index) => {
        if (activity.latitude && activity.longitude) {
          const point: [number, number] = [activity.latitude, activity.longitude];
          const activityId = getActivityId(dayPlan.day, index);
          allPoints.push(point);
          if (activity.type !== 'travel') {
            dayPoints.push(point);
          }

          const marker = L.marker(point, {
            icon: L.divIcon({
              className: 'custom-div-icon',
              html: `<div style="background-color:${color};" class="marker-pin"></div>`,
              iconSize: [30, 42],
              iconAnchor: [15, 42]
            })
          })
            .addTo(mapRef.current)
            .bindPopup(`<b>${activity.poiName}</b><br>${activity.time}`)
            .bindTooltip(`<div><b>${activity.poiName}</b><br><small>${activity.time}</small></div>`);

          marker.on('mouseover', () => onActivityHover(activityId));
          marker.on('mouseout', () => onActivityHover(null));
          marker.on('click', () => onActivitySelect(activityId));

          markersRef.current[activityId] = marker;
        }
      });
      
      if (dayPoints.length > 1) {
          const polyline = L.polyline(dayPoints, { color, weight: 3, opacity: 0.7 }).addTo(mapRef.current);
          polylinesRef.current.push(polyline);
      }
    });

    if (allPoints.length > 0) {
      mapRef.current.fitBounds(L.latLngBounds(allPoints), { padding: [50, 50] });
    }

  }, [itinerary, onActivityHover, onActivitySelect]);

  useEffect(() => {
    if (!mapRef.current) return;

    const pointsToShow: [number, number][] = [];

    // Control marker visibility based on activeDay
    Object.entries(markersRef.current).forEach(([activityId, marker]) => {
      const dayOfMarker = parseInt(activityId.split('-')[1], 10);
      const isVisible = activeDay === null || dayOfMarker === activeDay;

      if (isVisible) {
        if (!mapRef.current.hasLayer(marker)) marker.addTo(mapRef.current);
      } else {
        if (mapRef.current.hasLayer(marker)) marker.remove();
      }
    });

    // Control polyline visibility based on activeDay
    polylinesRef.current.forEach((polyline, index) => {
      const dayOfPolyline = index + 1; // Days are 1-indexed
      const isVisible = activeDay === null || dayOfPolyline === activeDay;
      
      if (isVisible) {
        if (!mapRef.current.hasLayer(polyline)) polyline.addTo(mapRef.current);
        polyline.bringToFront();
      } else {
        if (mapRef.current.hasLayer(polyline)) polyline.remove();
      }
    });

    // Collect points of visible items for bounds fitting
    itinerary.itinerary.forEach(dayPlan => {
      if (activeDay === null || dayPlan.day === activeDay) {
        dayPlan.activities.forEach(activity => {
          if (activity.latitude && activity.longitude) {
            pointsToShow.push([activity.latitude, activity.longitude]);
          }
        });
      }
    });

    // Fit map bounds to visible items
    if (pointsToShow.length > 0) {
      mapRef.current.fitBounds(L.latLngBounds(pointsToShow), { padding: [50, 50], maxZoom: 14, duration: 0.5 });
    }

  }, [activeDay, itinerary]);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const element = marker.getElement();
      if(element) {
        if (id === hoveredActivityId) {
          element.classList.add('marker-hovered');
          marker.setZIndexOffset(1000);
        } else {
          element.classList.remove('marker-hovered');
          if (id !== selectedActivityId) {
            marker.setZIndexOffset(0);
          }
        }
      }
    });
  }, [hoveredActivityId, selectedActivityId]);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const element = marker.getElement();
      if(element) {
        if (id === selectedActivityId) {
          element.classList.add('marker-selected');
          marker.setZIndexOffset(2000);
        } else {
          element.classList.remove('marker-selected');
          if (id !== hoveredActivityId) {
            marker.setZIndexOffset(0);
          }
        }
      }
    });
    
    if (selectedActivityId && markersRef.current[selectedActivityId]) {
        if(!markersRef.current[selectedActivityId].isPopupOpen()) {
            markersRef.current[selectedActivityId].openPopup();
        }
    }
  }, [selectedActivityId, hoveredActivityId]);

  return (
    <div className="h-full w-full rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <style>{`
        .marker-pin {
            width: 30px;
            height: 30px;
            border-radius: 50% 50% 50% 0;
            position: absolute;
            transform: rotate(-45deg);
            left: 50%;
            top: 50%;
            margin: -15px 0 0 -15px;
            border: 2px solid #ffffff;
            box-shadow: 0 3px 10px rgba(0,0,0,0.4);
            transition: all 0.2s ease-in-out;
        }
        .marker-pin::after {
            content: '';
            width: 14px;
            height: 14px;
            margin: 6px 0 0 6px;
            background: #ffffff;
            position: absolute;
            border-radius: 50%;
            box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);
        }
        .marker-hovered .marker-pin {
          transform: rotate(-45deg) scale(1.2);
        }
        .marker-selected .marker-pin {
            transform: rotate(-45deg) scale(1.3);
            border-color: #2563eb; /* blue-600 */
        }
        .leaflet-popup-content-wrapper, .leaflet-tooltip {
            border-radius: 8px;
            box-shadow: 0 3px 14px rgba(0,0,0,0.25);
            border-width: 0;
        }
        .leaflet-popup-content, .leaflet-tooltip-content {
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            padding: 1px;
            margin: 12px;
        }
        .leaflet-tooltip {
            border: 1px solid #ddd;
            background-color: #fff;
        }
        .leaflet-tooltip-content {
            margin: 8px 12px;
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full bg-gray-200" />
    </div>
  );
});