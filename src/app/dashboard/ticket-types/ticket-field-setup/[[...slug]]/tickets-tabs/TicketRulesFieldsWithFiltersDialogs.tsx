import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloudArrowUp } from '@fortawesome/pro-solid-svg-icons';
import { faCheckCircle, faTimesCircle } from '@fortawesome/pro-light-svg-icons';

import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';

/**
 * Module: TicketRulesFieldsWithFiltersDialogs
 * Centralizes publish, success, and unsaved-change dialogs for
 * field-visibility rule configuration in ticket type setup.
 */

// ── Dialog Layout Styles ─────────────────────────────────────────
const PUBLISH_DIALOG_PAPER_SX = {
  width: '100%',
  maxWidth: 430,
  borderRadius: 4,
  p: 1,
} as const;

const PUBLISH_DIALOG_CONTENT_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  py: 3,
} as const;

const PUBLISH_ICON_BOX_SX = {
  width: 72,
  height: 72,
  borderRadius: 3,
  bgcolor: 'primary.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

// ── Props Contract ───────────────────────────────────────────────
interface TicketRulesFieldsWithFiltersDialogsProps {
  isSaving: boolean;
  progressBarSx: Record<string, unknown>;
  saveProgress: { current: number; total: number; currentRoleName: string };
  isSaveConfirmOpen: boolean;
  onCloseSaveConfirm: () => void;
  onConfirmSave: () => Promise<void>;
  isSaveSuccessOpen: boolean;
  onCloseSaveSuccess: () => void;
  savedCount: { added: number; updated: number };
  isUnsavedDialogOpen: boolean;
  onCloseUnsavedDialog: () => void;
  onLeaveWithUnsavedChanges: () => void;
}

/**
 * Renders all modal dialogs used by the Rules with Filters tab:
 * publish progress, publish confirmation/success, and unsaved-change warning.
 */
export const TicketRulesFieldsWithFiltersDialogs = ({
  isSaving,
  progressBarSx,
  saveProgress,
  isSaveConfirmOpen,
  onCloseSaveConfirm,
  onConfirmSave,
  isSaveSuccessOpen,
  onCloseSaveSuccess,
  savedCount,
  isUnsavedDialogOpen,
  onCloseUnsavedDialog,
  onLeaveWithUnsavedChanges,
}: TicketRulesFieldsWithFiltersDialogsProps) => (
  <>
    <Dialog open={isSaving} PaperProps={{ sx: PUBLISH_DIALOG_PAPER_SX }}>
      <DialogContent sx={PUBLISH_DIALOG_CONTENT_SX}>
        <Box sx={PUBLISH_ICON_BOX_SX}>
          <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 32, color: 'white' }} />
        </Box>
        <Typography variant='h6' fontWeight={700}>
          Publishing Rules
        </Typography>
        <Box sx={{ width: '100%' }}>
          {/* Guard against divide-by-zero while the publish queue is still initializing. */}
          <LinearProgress variant='determinate' value={saveProgress.total > 0 ? (saveProgress.current / saveProgress.total) * 100 : 0} sx={progressBarSx} />
        </Box>
        <Typography variant='body2' color='text.secondary'>
          {saveProgress.currentRoleName || 'Preparing...'}
        </Typography>
        <Typography variant='caption' color='text.disabled'>
          {saveProgress.current} of {saveProgress.total} rule(s) processed
        </Typography>
      </DialogContent>
    </Dialog>

    {/* Save confirmation dialog */}
    <CustomDialog
      isOpen={isSaveConfirmOpen}
      onClose={onCloseSaveConfirm}
      icon={faCloudArrowUp}
      iconBackgroundColor='primary.main'
      title='Publish Rules'
      content='Are you sure you want to update field visibility rules? This action will create/update the rules in the system.'
      button1Text='Cancel'
      button2Text='Publish'
      Button1={onCloseSaveConfirm}
      Button2={onConfirmSave}
    />

    {/* Save success summary dialog */}
    <CustomDialog
      isOpen={isSaveSuccessOpen}
      onClose={onCloseSaveSuccess}
      icon={faCheckCircle}
      iconBackgroundColor='success.main'
      title='Rules Published'
      content={`${savedCount.added === 0 && savedCount.updated === 0 ? 'No changes were detected.' : `${savedCount.added > 0 ? `${savedCount.added} added` : ''}${savedCount.added > 0 && savedCount.updated > 0 ? ' and ' : ''}${savedCount.updated > 0 ? `${savedCount.updated} updated` : ''} field visibility rule(s) have been successfully published.`}`}
      button1Text='OK'
      Button1={onCloseSaveSuccess}
    />

    {/* Unsaved changes guard dialog */}
    <CustomDialog
      isOpen={isUnsavedDialogOpen}
      onClose={onCloseUnsavedDialog}
      icon={faTimesCircle}
      iconBackgroundColor='warning.main'
      title='Unsaved Changes'
      content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
      button1Text='Cancel'
      button2Text='Leave'
      Button1={onCloseUnsavedDialog}
      Button2={onLeaveWithUnsavedChanges}
    />
  </>
);
