import { useState, useEffect } from 'react';

export const useFrameworkReady = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Add any app initialization logic here
        // For example: font loading, async storage setup, etc.
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate init
        setIsReady(true);
      } catch (error) {
        console.error('App initialization failed:', error);
        setIsReady(true);
      }
    };

    initializeApp();
  }, []);

  return isReady;
};