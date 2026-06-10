'use client';

import React from 'react';
import GenericAccordion from '../../project-details/template-details/GenericAccordion';
import { Scrollbar } from 'src/components/scrollbar';
import { AccordionData } from '../accordionViewData';

interface SectionTreeProps {
  isEditMode: boolean;
  isViewModeOnly: boolean;
  data: AccordionData[];
  accordionData: AccordionData[];
  setData: React.Dispatch<React.SetStateAction<AccordionData[]>>;
  setViewRightPanel?: React.Dispatch<React.SetStateAction<boolean>>;
  setTitlePropertiesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSectionPropertiesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setTaskPropertiesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setFieldPropertiesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedField: string | null;
  setSelectedField: React.Dispatch<React.SetStateAction<string | null>>;
  editableLabel: string;
  setEditableLabel: React.Dispatch<React.SetStateAction<string>>;
  isEditing: string | null;
  setIsEditing: React.Dispatch<React.SetStateAction<string | null>>;
  currentLabel: string;
  setCurrentLabel: React.Dispatch<React.SetStateAction<string>>;
  handleSaveLabel: (...args: any[]) => void;
  handleEditLabel: (...args: any[]) => void;
  children: React.ReactNode;
}

function SectionTreeComponent({
  isEditMode,
  isViewModeOnly,
  data,
  accordionData,
  setData,
  setViewRightPanel,
  setTitlePropertiesOpen,
  setSectionPropertiesOpen,
  setTaskPropertiesOpen,
  setFieldPropertiesOpen,
  selectedField,
  setSelectedField,
  editableLabel,
  setEditableLabel,
  isEditing,
  setIsEditing,
  currentLabel,
  setCurrentLabel,
  handleSaveLabel,
  handleEditLabel,
  children,
}: SectionTreeProps) {
  if (isEditMode) {
    return (
      <Scrollbar sx={{ maxHeight: 'calc(100dvh - 224px)', overflowX: 'hidden' }}>
        <GenericAccordion
          data={data}
          viewRightPanel
          setViewRightPanel={setViewRightPanel}
          setData={setData}
          titlePropertiesOpen
          setTitlePropertiesOpen={setTitlePropertiesOpen}
          setSectionPropertiesOpen={setSectionPropertiesOpen}
          setTaskPropertiesOpen={setTaskPropertiesOpen}
          setFieldPropertiesOpen={setFieldPropertiesOpen}
          isSelectedField={selectedField}
          setSelectedField={setSelectedField}
          editableLabel={editableLabel}
          setEditableLabel={setEditableLabel}
          isEditing={isEditing}
          setIsEditing={setIsEditing}
          currentLabel={currentLabel}
          setCurrentLabel={setCurrentLabel}
          handleSaveLabel={handleSaveLabel}
          handleEditLabel={handleEditLabel}
        />
      </Scrollbar>
    );
  }

  if (isViewModeOnly) {
    return (
      <Scrollbar sx={{ maxHeight: 'calc(100dvh - 224px)', overflowX: 'hidden' }}>
        <GenericAccordion
          data={accordionData}
          setData={setData}
          editableLabel={editableLabel}
          setEditableLabel={setEditableLabel}
          isEditing={isEditing}
          setIsEditing={setIsEditing}
          currentLabel={currentLabel}
          setCurrentLabel={setCurrentLabel}
          handleSaveLabel={handleSaveLabel}
          handleEditLabel={handleEditLabel}
        />
      </Scrollbar>
    );
  }

  return <>{children}</>;
}

export const SectionTree = React.memo(SectionTreeComponent);
