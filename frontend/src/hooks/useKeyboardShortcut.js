import { useEffect } from 'react';

const useKeyboardShortcut = (key, callback, { metaOrCtrl = true } = {}) => {
  useEffect(() => {
    const handler = (event) => {
      if (!event.key) return;
      const modifierMatch = metaOrCtrl ? event.metaKey || event.ctrlKey : true;
      if (modifierMatch && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        callback(event);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, callback, metaOrCtrl]);
};

export default useKeyboardShortcut;
