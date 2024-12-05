import { toast } from '@/components/ui/use-toast';
import Bugsnag from '@bugsnag/js';

/**
 * Represents metadata for an XHR error.
 * @typedef {Object} XHRErrorMetadata
 * @property {number} status - The HTTP status code.
 * @property {string} statusText - The status text of the response.
 * @property {string} responseText - The response body text.
 * @property {string} url - The URL of the request.
 */
type XHRErrorMetadata = {
  status: number;
  statusText: string;
  responseText: string;
  url: string;
};

/**
 * Defines the shape of the error object using type intersection.
 * @typedef {Error & XHRErrorMetadata} XHRErrorType
 * @property {string} name - The name of the error.
 * @property {function} toJSON - Converts the error to a JSON representation.
 */
type XHRErrorType = Error &
  XHRErrorMetadata & {
    name: string;
    toJSON(): {
      name: string;
      message: string;
      status: number;
      statusText: string;
      responseText: string;
      url: string;
    };
  };

/**
 * Creates an XHR error object from the given XMLHttpRequest and URL.
 * @param {XMLHttpRequest} xhr - The XMLHttpRequest object.
 * @param {string} url - The URL of the request.
 * @returns {XHRErrorType} The created XHR error object.
 */
export const createXHRError = (xhr: XMLHttpRequest, url: string) => {
  const metadata: XHRErrorMetadata = {
    status: xhr.status,
    statusText: xhr.statusText || 'Network request failed',
    responseText: xhr.responseText,
    url,
  };

  const error = new Error(`XHR Error: ${metadata.statusText}`) as XHRErrorType;
  const errorMessage = error.message;

  return Object.assign(error, {
    name: 'XMLHttpRequestError',
    ...metadata,
    toJSON(): ReturnType<XHRErrorType['toJSON']> {
      return {
        name: this.name,
        message: errorMessage,
        ...metadata,
      };
    },
  });
};

/**
 * Handles an XHR error by creating an error object, notifying Bugsnag,
 * showing a toast message, and optionally reloading the page.
 * @param {XMLHttpRequest} xhr - The XMLHttpRequest object.
 * @param {string} url - The URL of the request.
 * @param {Object} [options] - Optional settings for handling the error.
 * @param {boolean} [options.showToast=true] - Whether to show a toast notification.
 * @param {boolean} [options.reloadPage=false] - Whether to reload the page.
 * @returns {XHRErrorType} The created XHR error object.
 */
export const handleXHRError = (
  xhr: XMLHttpRequest,
  url: string,
  options?: {
    showToast?: boolean;
    reloadPage?: boolean;
  },
) => {
  const error = createXHRError(xhr, url);

  // Report to Bugsnag with context
  Bugsnag.notify(error, (event) => {
    event.addMetadata('xhr', {
      status: xhr.status,
      statusText: xhr.statusText,
      responseText: xhr.responseText,
      url,
    });
  });

  // Show user feedback if needed
  if (options?.showToast !== false) {
    toast({
      variant: 'destructive',
      title: 'Request Failed',
      description: xhr.statusText || 'An error occurred. Please try again.',
      duration: 4000,
    });
  }

  // Reload page if needed
  if (options?.reloadPage) {
    window.location.reload();
  }

  return error;
};
