// Main components
export { TicketCreationDrawer } from './components/TicketCreationDrawer';
export { DynamicFieldRenderer } from './components/DynamicFieldRenderer';

// Hooks
export { useTicketCreation } from './hooks/useTicketCreation';

// Services
export { TicketCreationService } from './services/ticket-creation.service';

// DTOs
export { TicketCreationDto } from './dto/ticket-creation.dto';

// Types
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
} from './types/ticket-creation.types';
