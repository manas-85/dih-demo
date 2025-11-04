// Main components
export { TicketEditDrawer } from './components/TicketEditDrawer';

// Hooks
export { useTicketEdit } from './hooks/useTicketEdit';

// Services
export { TicketEditService } from './services/ticket-edit.service';

// DTOs
export { TicketEditDto } from './dto/ticket-edit.dto';

// Types are reused from create-ticket
export type {
  TicketType,
  AssigneeOption,
  LocationOption,
  PriorityOption,
  WorkflowOption,
  ConfiguredField,
  TicketTypeConfiguration,
  CreateTicketDto,
  TicketCreationFormState,
  ValidationResult,
  FieldResponse,
  CreateTicketResponse,
} from '../create-ticket/types/ticket-creation.types';
