import type { TaskRow } from './types';
import {
  maintenanceType,
  assetsType,
  travelExpenseType,
  deploymentType,
  operationType,
  inspectionType,
} from './data/mock-data';

export const generateAvatarInitials = (name: string | string[]): string => {
  if (Array.isArray(name)) {
    return name
      .map((item: string) => {
        const nameParts = item.split(' ');
        return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
      })
      .join('');
  } else if (typeof name === 'string') {
    const nameParts = name.split(' ');
    return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
  }
  return '';
};

export const validateDateFormat = (value: string) => {
  const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
  const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
  return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
};

export const getCellClass = (value: unknown) => {
  return !value || (Array.isArray(value) && value.length === 0) ? 'error-cell' : 'filled-cell';
};

export const getCellClassForRow = (params: { row: TaskRow; field: string }) => {
  const row = params.row;
  const columnField = params.field as keyof TaskRow;
  return getCellClass(row[columnField]);
};

export const getRowsWithErrorCells = (rows: TaskRow[]) => {
  return rows.filter((row: TaskRow) => (Object.keys(row) as (keyof TaskRow)[]).some(columnField => getCellClass(row[columnField]) === 'error-cell'));
};

export const getTicketFormOptions = (selectedTicketType: string) => {
  switch (selectedTicketType) {
    case 'Maintenance':
      return maintenanceType.map(type => type.name);
    case 'Assets':
      return assetsType.map(type => type.name);
    case 'Travel Expense':
      return travelExpenseType.map(type => type.name);
    case 'Deployment':
      return deploymentType.map(type => type.name);
    case 'Operations':
      return operationType.map(type => type.name);
    case 'Inspection':
      return inspectionType.map(type => type.name);
    default:
      return [];
  }
};
