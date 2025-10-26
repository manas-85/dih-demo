/**
 * Utility to detect if the app is loaded in an iframe
 * and extract embedding information
 */

export const getEmbeddingInfo = () => {
  const urlParams = new URLSearchParams(window.location.search);
  
  const isEmbedded = urlParams.get('embedded') === 'true';
  const source = urlParams.get('source') || null;
  
  // Additional check: verify if actually in iframe
  const isInIframe = window.self !== window.top;
  
  return {
    isEmbedded: isEmbedded || isInIframe,
    source,
    isInIframe,
    embeddedViaParam: isEmbedded
  };
};

// Optional: Get specific param value
export const getEmbedParam = (paramName) => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(paramName);
};

