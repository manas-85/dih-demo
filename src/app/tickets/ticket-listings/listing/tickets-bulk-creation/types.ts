import type { GridRowSelectionModel } from '@mui/x-data-grid-premium';
import type { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';

export interface User {
  id: number;
  name: string;
}

export interface TaskRow {
  id: number;
  ticket: string;
  streetAddress?: string;
  assigne1?: string[];
  assigne2?: string[];
  assigne3?: string[];
  assigne4?: string[];
  plannedDate?: string;
  comments?: string;
  description?: string;
}

export interface MaintenanceRowType {
  id: number;
  location: string[];
  owner: string;
  plannedDate: Date | string | null;
  priority: string;
}

export interface TravelExpenseRowType {
  id: number;
  employee: string;
  driver: string;
  date: Date | string | null;
  travelFrom: string;
  travelTo: string;
}

export interface AssetDecomRowType {
  id: number;
  location: string;
  assignee: string;
  plannedDate: Date | string | null;
  priority: string;
}

export interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

export interface Params {
  id: string | number;
  field: string;
}

export type AppliedFilters = {
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
};

export interface BulkUpdateDrawerProps {
  onNext?: () => void | any;
  closeDrawer?: () => void | any;
  currentStep?: number;
  formNextEnable?: boolean;
  setUploadDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportSuccessful?: React.Dispatch<React.SetStateAction<boolean>>;
  isValidateDone?: boolean;
  isReviewDone?: boolean;
  setReviewDone?: React.Dispatch<React.SetStateAction<boolean>>;
  resetForm?: boolean;
  onUpdateStepper?: (type: string, workflow: string) => void;
  isErrorEditable?: boolean;
  setErrorEditable?: (editable: boolean) => void;
  setRowWithErrors?: (errors: TaskRow[]) => void;
}
