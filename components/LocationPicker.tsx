import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Loader2, Search } from 'lucide-react';
import { getTranslation } from '../utils/translations';

interface LocationPickerProps {
  onLocationFound: (loc: { lat: number; lng: number; address: string }) => void;
  language?: string;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ onLocationFound, language }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [addressText, setAddressText] = useState("Panaji, Goa");
  const [manualInput, setManualInput] = useState("");
  const [showInput, setShowInput] = useState(false);

  const t = (key: string) => getTranslation(language, key);

  // Panaji, Goa coordinates as fallback
  const GOA_DEFAULT = { lat: 15.4909, lng: 73.8278 };

  const detectLocation = () => {
    setStatus('loading');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setStatus('success');
          const detectedText = t('currentLocationGPS');
          setAddressText(detectedText);
          onLocationFound({ 
              lat: position.coords.latitude, 
              lng: position.coords.longitude, 
              address: detectedText 
          });
        },
        (error) => {
          console.error("Geo Error", error);
          setStatus('success');
          setAddressText("Panaji, Goa");
          onLocationFound({ ...GOA_DEFAULT, address: "Panaji, Goa" });
        }
      );
    } else {
      setStatus('success');
      setAddressText("Panaji, Goa");
      onLocationFound({ ...GOA_DEFAULT, address: "Panaji, Goa" });
    }
  };

  const handleManualLocation = (e: React.FormEvent) => {
      e.preventDefault();
      if (manualInput.trim()) {
          setAddressText(manualInput);
          // Only update visual text; in a real app, this would geocode the address to lat/lng.
          // The visual iframe map updates because 'addressText' changes.
          onLocationFound({ ...GOA_DEFAULT, address: manualInput });
          setShowInput(false);
          setManualInput("");
      }
  };

  useEffect(() => {
    detectLocation();
  }, []);

  return (
    <div className="w-full bg-surface-950 rounded-xl overflow-hidden border border-surface-700 relative group">
      {/* Google Maps Embed Visual - updates when addressText changes */}
      <div className="h-48 w-full bg-[#0f172a] relative overflow-hidden">
        <iframe 
            width="100%" 
            height="100%" 
            frameBorder="0" 
            style={{border:0, filter: 'invert(90%) hue-rotate(180deg) contrast(90%)'}} 
            src={`https://www.google.com/maps?q=${encodeURIComponent(addressText)}&output=embed`} 
            allowFullScreen
            loading="lazy"
        ></iframe>
        
        {/* Overlay for detecting state */}
        {status === 'loading' && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm z-10">
                <div className="flex flex-col items-center text-neon-blue">
                    <Loader2 className="w-8 h-8 animate-spin mb-2" />
                    <span className="text-xs font-bold">{t('detecting')}</span>
                </div>
            </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="p-4 flex items-center justify-between bg-surface-900">
        <div className="flex items-center gap-3 flex-1">
            <div className={`p-2 rounded-lg ${status === 'loading' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500'}`}>
                <MapPin className="w-5 h-5" />
            </div>
            <div className="flex-1">
                {showInput ? (
                    <form onSubmit={handleManualLocation} className="flex gap-2">
                        <input 
                            type="text" 
                            className="bg-surface-800 border border-surface-700 rounded px-2 py-1 text-sm text-white w-full focus:border-neon-blue outline-none"
                            placeholder={t('enterLocation')}
                            value={manualInput}
                            onChange={(e) => setManualInput(e.target.value)}
                            autoFocus
                        />
                        <button type="submit" className="text-xs bg-neon-blue text-surface-950 px-2 rounded font-bold">OK</button>
                    </form>
                ) : (
                    <>
                        <p className="text-sm font-medium text-white truncate max-w-[200px]">{addressText}</p>
                        <p className="text-xs text-slate-500">{status === 'loading' ? t('waitingGPS') : t('locationLocked')}</p>
                    </>
                )}
            </div>
        </div>
        <div className="flex gap-2">
             <button 
                onClick={() => setShowInput(!showInput)}
                className="p-2 hover:bg-surface-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                title={t('searchLocation')}
            >
                <Search className="w-5 h-5" />
            </button>
            <button 
                onClick={detectLocation}
                className="p-2 hover:bg-surface-800 rounded-lg text-neon-blue transition-colors"
                title={t('useGPS')}
            >
                <Navigation className="w-5 h-5" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;