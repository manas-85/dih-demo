/// <reference types="react" />

// Ensure JSX namespace is available globally
declare global {
  namespace JSX {
    interface IntrinsicElements extends React.JSX.IntrinsicElements {}
  }
}

export {};
