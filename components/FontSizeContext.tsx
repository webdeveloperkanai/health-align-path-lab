import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface FontSizeContextType {
    fontSize: number;
    setFontSize: (size: number) => void;
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

export function FontSizeProvider({ children }: { children: ReactNode }) {
    const [fontSize, setFontSizeState] = useState(12);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const savedSize = localStorage.getItem('app_font_size');
        if (savedSize) {
            setFontSizeState(parseInt(savedSize, 10));
        }
    }, []);

    const setFontSize = (size: number) => {
        setFontSizeState(size);
        localStorage.setItem('app_font_size', size.toString());
    };

    useEffect(() => {
        if (mounted) {
            document.documentElement.style.fontSize = `${fontSize}px`;
        }
    }, [fontSize, mounted]);

    if (!mounted) {
        return null;
    }

    return (
        <FontSizeContext.Provider value={{ fontSize, setFontSize }}>
            {children}
        </FontSizeContext.Provider>
    );
}

export function useFontSize() {
    const context = useContext(FontSizeContext);
    if (context === undefined) {
        throw new Error('useFontSize must be used within a FontSizeProvider');
    }
    return context;
}
