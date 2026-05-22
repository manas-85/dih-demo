import type { ResultCardConfig } from '../types';

export const fieldforceResultCard: ResultCardConfig = {
  fieldMapping: {
    idKey: 'ticket_id',
    titleKey: 'summary',
    statusKey: 'current_status_name',
    priorityKey: 'priority_name',
    typeKey: 'ticket_type_name',
    creatorKey: 'created_by_user_name',
    timestampKey: 'updated_at',
    fallbackIdKey: 'id',
  },
  priorityColors: {
    high: 'error',
    medium: 'warning',
    low: 'info',
  },
  statusColors: {
    'in progress': 'secondary',
    'to do': 'default',
    open: 'success',
    closed: 'default',
    done: 'success',
  },
};
