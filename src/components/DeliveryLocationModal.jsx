import React from 'react';
import { X, MapPin, Search, Crosshair } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const DeliveryLocationModal = ({ isOpen, onClose }) => {
    const { t } = useLanguage();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-[500px] rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="flex items-center justify-center relative py-4 border-b">
                    <div className="flex items-center gap-2 text-xl font-bold text-gray-800">
                        <MapPin className="h-6 w-6" />
                        <span>{t('locationHeader')}</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-500 transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">

                    {/* Map Area */}
                    <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 mb-6 group">
                        {/* Map Placeholder Image */}
                        <img
                            src="https://media.wired.com/photos/59269cd37034dc5f91becd32/master/pass/GoogleMapTA.jpg"
                            alt="Map of Dhaka"
                            className="w-full h-full object-cover opacity-80"
                        />

                        {/* Search Overlay on Map */}
                        <div className="absolute top-4 left-4 right-4 flex shadow-md">
                            <div className="flex-1 bg-white flex items-center px-3 h-10 rounded-l-md border-r">
                                <Search className="h-4 w-4 text-gray-400 mr-2" />
                                <input
                                    type="text"
                                    placeholder={t('searchLocation')}
                                    className="flex-1 text-sm outline-none text-gray-700 placeholder:text-gray-400"
                                />
                                <X className="h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600" />
                            </div>
                            <button className="bg-[#E31E24] hover:bg-red-700 text-white h-10 w-10 flex items-center justify-center rounded-r-md transition-colors">
                                <Crosshair className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Central Pin Marker */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
                            <MapPin className="h-10 w-10 text-[#E31E24] drop-shadow-md fill-current" />
                        </div>
                    </div>

                    {/* OR Divider */}
                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-[1px] bg-gray-200 flex-1" />
                        <div className="h-8 w-8 rounded-full border border-gray-200 flex items-center justify-center text-xs text-gray-500 bg-white">
                            {t('or')}
                        </div>
                        <div className="h-[1px] bg-gray-200 flex-1" />
                    </div>

                    {/* Dropdowns */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <select className="w-full h-11 px-3 bg-white border border-gray-200 rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#E31E24] cursor-pointer appearance-none">
                            <option value="">{t('selectDistrict')}</option>
                            <option value="dhaka">Dhaka</option>
                            <option value="chittagong">Chittagong</option>
                        </select>
                        <select className="w-full h-11 px-3 bg-white border border-gray-200 rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#E31E24] cursor-pointer appearance-none">
                            <option value="">{t('selectArea')}</option>
                            <option value="banani">Banani</option>
                            <option value="gulshan">Gulshan</option>
                            <option value="dhanmondi">Dhanmondi</option>
                        </select>
                    </div>

                    {/* Done Button */}
                    <button
                        onClick={onClose}
                        className="w-full bg-[#fec400] hover:bg-[#eebb00] text-black font-bold py-3 rounded-md transition-colors uppercase tracking-wide text-sm"
                    >
                        {t('done')}
                    </button>

                </div>

                {/* Decorative footer pattern (optional, mimicking the screenshot's bottom pattern if any) */}
                <div className="h-2 bg-gradient-to-r from-gray-100 to-gray-200" />
            </div>
        </div>
    );
};

export default DeliveryLocationModal;
