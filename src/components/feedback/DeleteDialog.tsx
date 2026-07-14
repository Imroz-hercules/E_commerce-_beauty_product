import { ConfirmDialog } from './ConfirmDialog'

interface DeleteDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  description?: string
  isLoading?: boolean
}

export function DeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete item',
  description = 'This action cannot be undone. Do you want to delete this item?',
  isLoading = false,
}: DeleteDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={description}
      confirmLabel="Delete"
      cancelLabel="Cancel"
      isLoading={isLoading}
      variant="danger"
    />
  )
}
