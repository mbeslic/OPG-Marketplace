/**
 * Accessibility Utilities
 *
 * Helper functions and constants for improving accessibility across the application
 */

/**
 * ARIA role constants for semantic HTML
 */
export const ARIA_ROLES = {
  NAVIGATION: 'navigation',
  MAIN: 'main',
  SEARCH: 'search',
  BUTTON: 'button',
  LINK: 'link',
  LIST: 'list',
  LISTITEM: 'listitem',
  ALERT: 'alert',
  DIALOG: 'dialog',
  BANNER: 'banner',
  COMPLEMENTARY: 'complementary',
  CONTENTINFO: 'contentinfo',
  FORM: 'form',
  REGION: 'region',
};

/**
 * ARIA live region politeness levels
 */
export const ARIA_LIVE = {
  OFF: 'off',
  POLITE: 'polite',
  ASSERTIVE: 'assertive',
};

/**
 * Keyboard key codes for navigation
 */
export const KEY_CODES = {
  ENTER: 13,
  ESCAPE: 27,
  SPACE: 32,
  ARROW_UP: 38,
  ARROW_DOWN: 40,
  ARROW_LEFT: 37,
  ARROW_RIGHT: 39,
  TAB: 9,
  HOME: 36,
  END: 35,
};

/**
 * Check if an element should be focusable
 * @param {HTMLElement} element
 * @returns {boolean}
 */
export const isFocusable = (element) => {
  if (!element) return false;

  const focusableTags = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];
  const isNativelyFocusable = focusableTags.includes(element.tagName);
  const hasTabIndex = element.hasAttribute('tabindex') && element.getAttribute('tabindex') !== '-1';
  const isDisabled = element.hasAttribute('disabled');

  return (isNativelyFocusable || hasTabIndex) && !isDisabled;
};

/**
 * Get all focusable elements within a container
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
export const getFocusableElements = (container) => {
  if (!container) return [];

  const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  return Array.from(container.querySelectorAll(selector)).filter(
    el => !el.hasAttribute('aria-hidden')
  );
};

/**
 * Trap focus within a container (useful for modals)
 * @param {HTMLElement} container
 * @param {KeyboardEvent} event
 */
export const trapFocus = (container, event) => {
  const focusableElements = getFocusableElements(container);
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (event.key === 'Tab' || event.keyCode === KEY_CODES.TAB) {
    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }

  if (event.key === 'Escape' || event.keyCode === KEY_CODES.ESCAPE) {
    return true; // Signal to close modal
  }

  return false;
};

/**
 * Announce message to screen readers
 * @param {string} message
 * @param {string} politeness - 'polite' or 'assertive'
 */
export const announceToScreenReader = (message, politeness = ARIA_LIVE.POLITE) => {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', politeness);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Get descriptive label for form field
 * @param {string} fieldName
 * @param {boolean} required
 * @returns {string}
 */
export const getFieldLabel = (fieldName, required = false) => {
  const label = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
  return required ? `${label} (required)` : label;
};

/**
 * Generate accessible button props
 * @param {string} label
 * @param {function} onClick
 * @param {object} options
 * @returns {object}
 */
export const getAccessibleButtonProps = (label, onClick, options = {}) => {
  const {
    disabled = false,
    pressed = undefined,
    expanded = undefined,
    controls = undefined,
    describedBy = undefined,
  } = options;

  const props = {
    'aria-label': label,
    onClick,
    disabled,
    role: 'button',
    tabIndex: disabled ? -1 : 0,
  };

  if (pressed !== undefined) props['aria-pressed'] = pressed;
  if (expanded !== undefined) props['aria-expanded'] = expanded;
  if (controls) props['aria-controls'] = controls;
  if (describedBy) props['aria-describedby'] = describedBy;

  return props;
};

/**
 * Generate accessible link props
 * @param {string} label
 * @param {string} href
 * @param {object} options
 * @returns {object}
 */
export const getAccessibleLinkProps = (label, href, options = {}) => {
  const {
    external = false,
    current = false,
    describedBy = undefined,
  } = options;

  const props = {
    'aria-label': label,
    href,
  };

  if (external) {
    props['aria-label'] = `${label} (opens in new tab)`;
    props.target = '_blank';
    props.rel = 'noopener noreferrer';
  }

  if (current) props['aria-current'] = 'page';
  if (describedBy) props['aria-describedby'] = describedBy;

  return props;
};

/**
 * Skip to main content link (for keyboard users)
 * @returns {JSX.Element}
 */
// SkipToMainContent component has been moved to:
// frontend/src/components/common/SkipToMainContent.jsx

/**
 * Visually hidden class for screen reader only content
 */
export const srOnlyStyles = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};
