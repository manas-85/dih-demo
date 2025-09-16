import React, { useState, useRef } from 'react';
import { List, ListItemButton, ListItemText, Divider, Box } from '@mui/material';
import { Scrollbar } from 'src/components/scrollbar';
import '../tags-comments/tags-comments-box.css';

interface ContentEditorProps {
  mentionOptions: string[];
  hashtagOptions: string[];
  questionsOptions: string[];
}

const EditableContentWithTags = ({
  mentionOptions,
  hashtagOptions,
  questionsOptions,
}: ContentEditorProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [dropdownType, setDropdownType] = useState<'@' | '#' | '?' | null>(null);
  /* const [mentionOptions] = useState(['Option 1', 'Option 2', 'Option 3']);
  const [hashtagOptions] = useState(['trending', 'news', 'tech', 'development']);
  const [questionsOptions] = useState(['Question 1', 'Question 2']); */
  const editorRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    const selection = window.getSelection();
    if (!selection || !selection.anchorNode) return;

    const text = selection.anchorNode.textContent || '';
    const position = selection.anchorOffset;
    const lastChar = text[position - 1];

    if (lastChar === '@' || lastChar === '#' || lastChar === '?') {
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      console.log(rect);
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX - 515,
      });
      setDropdownType(lastChar as '@' | '#' | '?');
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
      setDropdownType(null);
    }
  };

  const handleOptionClick = (option: string) => {
    if (!editorRef.current) return;

    const selection = window.getSelection();
    if (!selection || !selection.anchorNode) return;

    const range = selection.getRangeAt(0);
    const text = selection.anchorNode.textContent || '';
    const position = selection.anchorOffset;

    // Find the position of the last trigger character before cursor
    const triggerChar = dropdownType === '#' ? '#' : dropdownType === '@' ? '@' : '?';
    const lastTriggerIndex = text.substring(0, position).lastIndexOf(triggerChar);
    if (lastTriggerIndex === -1) return;

    // Create the chip span element
    const chipSpan = document.createElement('span');
    chipSpan.className = `chip-style ${
      dropdownType === '@' ? 'bg-green-100' : dropdownType === '#' ? 'bg-red-100' : 'bg-blue-100'
    }`;
    chipSpan.contentEditable = 'false';
    chipSpan.textContent = `${dropdownType} ${option}`;
    /* chipSpan.textContent = option; */

    // Replace the trigger character with the chip
    const before = text.substring(0, lastTriggerIndex);
    const after = text.substring(position);

    // Clear the text content and add the parts
    if (selection.anchorNode.nodeType === Node.TEXT_NODE) {
      const textNode = selection.anchorNode;
      const parentNode = textNode.parentNode;

      // Create text nodes for before and after
      const beforeNode = document.createTextNode(before);
      const afterNode = document.createTextNode(' ' + after);

      // Replace the old text node with the new content
      parentNode?.replaceChild(beforeNode, textNode);
      parentNode?.insertBefore(chipSpan, beforeNode.nextSibling);
      parentNode?.insertBefore(afterNode, chipSpan.nextSibling);

      // Set cursor position after the chip
      const range = document.createRange();
      range.setStartAfter(chipSpan);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    setShowDropdown(false);
    setDropdownType(null);
  };

  const currentOptions =
    dropdownType === '#'
      ? hashtagOptions
      : dropdownType === '@'
      ? mentionOptions
      : questionsOptions;

  return (
    <Box>
      <div
        ref={editorRef}
        contentEditable
        className="contenteditable scrollY-element"
        onInput={handleInput}
        suppressContentEditableWarning
      />
      {showDropdown && (
        <List
          sx={{
            width: '100%',
            maxWidth: 250,
            bgcolor: 'background.paper',
            position: 'absolute',
            border: '1px solid',
            borderColor: (theme) => theme.palette.divider,
            borderRadius: 1,
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            boxShadow: '0 4px 6px 0 rgba(0,0,0,0.1)',
          }}
        >
          {currentOptions.map((option, index) => (
            <>
              <ListItemButton
                key={option}
                onClick={() => handleOptionClick(option)}
              >
                <ListItemText primary={option} />
              </ListItemButton>
              {index < currentOptions.length - 1 && <Divider />}
            </>
          ))}
        </List>
      )}
    </Box>
  );
};

export default EditableContentWithTags;
