'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp, faStop } from '@fortawesome/pro-light-svg-icons';

interface ChatInterfaceProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  showStopButton?: boolean;
  onStop?: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSubmit, isLoading, placeholder = 'Ask a question...', showStopButton = false, onStop }) => {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = (element: HTMLTextAreaElement) => {
    element.style.height = 'auto';
    const minHeight = 44;
    const maxHeight = 130;
    const contentHeight = Math.min(Math.max(element.scrollHeight, minHeight), maxHeight);
    element.style.height = `${contentHeight}px`;
    element.style.overflowY = contentHeight === maxHeight ? 'scroll' : 'hidden';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    adjustTextareaHeight(e.target);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSubmit(inputValue.trim());
      setInputValue('');
      if (textareaRef.current) {
        textareaRef.current.style.height = '44px';
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div style={{ display: 'flex', position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          maxLength={800}
          rows={1}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          style={{
            resize: 'none',
            width: '100%',
            minHeight: '44px',
            maxHeight: '130px',
            padding: '12px 50px 12px 12px',
            fontSize: '16px',
            border: '1px solid #b8bbc1',
            borderRadius: '8px',
            backgroundColor: 'transparent',
            fontFamily: 'inherit',
            lineHeight: '1.5',
          }}
        />
        {showStopButton && onStop ? (
          <button
            type='button'
            onClick={onStop}
            style={{
              position: 'absolute',
              right: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 12px',
              cursor: 'pointer',
            }}
          >
            <FontAwesomeIcon icon={faStop} />
          </button>
        ) : (
          <button
            type='submit'
            disabled={!inputValue.trim() || isLoading}
            style={{
              position: 'absolute',
              right: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: inputValue.trim() && !isLoading ? '#820263' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 12px',
              cursor: inputValue.trim() && !isLoading ? 'pointer' : 'not-allowed',
            }}
          >
            <FontAwesomeIcon icon={faArrowUp} />
          </button>
        )}
      </div>
    </form>
  );
};
