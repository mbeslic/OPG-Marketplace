import { useEffect } from 'react';
import { KEY_CODES } from '../utils/accessibility';

/**
 * useKeyboardNavigation Hook
 *
 * Provides keyboard navigation support for interactive elements
 * @param {object} options - Configuration options
 */
export const useKeyboardNavigation = (options = {}) => {
  const {
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onSpace,
    enabled = true,
  } = options;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event) => {
      const { key, keyCode } = event;

      switch (keyCode) {
        case KEY_CODES.ENTER:
          if (onEnter) {
            event.preventDefault();
            onEnter(event);
          }
          break;

        case KEY_CODES.ESCAPE:
          if (onEscape) {
            event.preventDefault();
            onEscape(event);
          }
          break;

        case KEY_CODES.SPACE:
          if (onSpace) {
            event.preventDefault();
            onSpace(event);
          }
          break;

        case KEY_CODES.ARROW_UP:
          if (onArrowUp) {
            event.preventDefault();
            onArrowUp(event);
          }
          break;

        case KEY_CODES.ARROW_DOWN:
          if (onArrowDown) {
            event.preventDefault();
            onArrowDown(event);
          }
          break;

        case KEY_CODES.ARROW_LEFT:
          if (onArrowLeft) {
            event.preventDefault();
            onArrowLeft(event);
          }
          break;

        case KEY_CODES.ARROW_RIGHT:
          if (onArrowRight) {
            event.preventDefault();
            onArrowRight(event);
          }
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onEnter, onEscape, onArrowUp, onArrowDown, onArrowLeft, onArrowRight, onSpace, enabled]);
};

/**
 * useFocusTrap Hook
 *
 * Traps focus within a container (useful for modals/dialogs)
 * @param {React.RefObject} containerRef - Reference to container element
 * @param {boolean} enabled - Whether trap is active
 */
export const useFocusTrap = (containerRef, enabled = true) => {
  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Focus first element on mount
    firstElement?.focus();

    const handleKeyDown = (event) => {
      if (event.key !== 'Tab') return;

      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, enabled]);
};
