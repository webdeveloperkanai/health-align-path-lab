import dynamic from 'next/dynamic';

const GoogleMapPicker = dynamic(() => import('./GoogleMapPicker'), {
    ssr: false,
    loading: () => (
        <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400 font-bold text-xs uppercase">
            Loading Map...
        </div>
    ),
});

export default GoogleMapPicker;
