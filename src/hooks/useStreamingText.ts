import { useState, useEffect, useRef } from 'react';

interface UseStreamingTextProps {
    text: string;
    speed?: number;
    enabled?: boolean;
}

interface UseStreamingTextReturn {
    displayedText: string;
    isStreaming: boolean;
    skip: () => void;
}

export function useStreamingText({
    text,
    speed = 10,
    enabled = true
}: UseStreamingTextProps): UseStreamingTextReturn {
    const [displayedText, setDisplayedText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const indexRef = useRef(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const previousTextRef = useRef('');

    useEffect(() => {
        // If text hasn't changed or streaming is disabled, show full text immediately
        if (!enabled || text === previousTextRef.current) {
            setDisplayedText(text);
            return;
        }

        // Reset for new text
        previousTextRef.current = text;
        indexRef.current = 0;
        setDisplayedText('');
        setIsStreaming(true);

        // Clear any existing interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        // Start streaming
        intervalRef.current = setInterval(() => {
            if (indexRef.current < text.length) {
                // Add multiple characters per tick for faster streaming
                const charsToAdd = Math.min(5, text.length - indexRef.current);
                const newText = text.substring(0, indexRef.current + charsToAdd);
                setDisplayedText(newText);
                indexRef.current += charsToAdd;
            } else {
                // Complete
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                }
                setDisplayedText(text);
                setIsStreaming(false);
            }
        }, speed);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [text, speed, enabled]);

    const skip = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setDisplayedText(text);
        setIsStreaming(false);
    };

    return { displayedText, isStreaming, skip };
}
