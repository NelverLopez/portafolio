import { useEffect, useRef } from 'react';

const LETTERS = ['N', 'E', 'L', 'V', 'E', 'R'];
const COLORS = [
    '#E62429', // Spider-Man Red
    '#0064C5', // Spider-Man Blue
    '#1c1917', // CV Sidebar Dark (Stone 900) - Matches the "Black Suit" / CV Theme
    '#E62429', // Red
    '#0064C5', // Blue
    '#1c1917', // Dark
];

export const useDynamicFavicon = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const indexRef = useRef(0);

    useEffect(() => {
        let isMounted = true;

        // Create canvas if it doesn't exist
        if (!canvasRef.current) {
            canvasRef.current = document.createElement('canvas');
            canvasRef.current.width = 32;
            canvasRef.current.height = 32;
        }

        const updateFavicon = () => {
            if (!isMounted) return;

            const canvas = canvasRef.current;
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Ensure index is always valid
            const currentIndex = indexRef.current % LETTERS.length;
            const letter = LETTERS[currentIndex];
            // Map color 1:1 with the letter index for consistency
            const color = COLORS[currentIndex % COLORS.length];

            // Clear canvas
            ctx.clearRect(0, 0, 32, 32);

            // Draw background
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(16, 16, 16, 0, 2 * Math.PI);
            ctx.fill();

            // Draw text
            ctx.fillStyle = '#FFFFFF';
            // Use Bangers font, fallback to impact or sans-serif
            ctx.font = '24px "Bangers", Impact, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            // Adjust Y position slightly for Bangers font centering
            ctx.fillText(letter, 16, 18);

            // Update favicon link
            const dataUrl = canvas.toDataURL('image/png');
            let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;

            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }

            link.href = dataUrl;

            // Increment index for next frame
            indexRef.current = (currentIndex + 1) % LETTERS.length;
        };

        // Wait for fonts to load before starting
        document.fonts.ready.then(() => {
            if (!isMounted) return;

            // Reset index to 0 to ensure we start from 'N'
            indexRef.current = 0;

            // Initial update
            updateFavicon();

            // Set interval
            intervalRef.current = setInterval(updateFavicon, 1000);
        });

        return () => {
            isMounted = false;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);
};
