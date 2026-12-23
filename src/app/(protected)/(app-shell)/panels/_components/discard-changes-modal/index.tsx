import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface DiscardChangesModalProps {
  panelName: string;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

export function DiscardChangesModal({ panelName, onKeepEditing, onDiscard }: DiscardChangesModalProps) {
  return (
    <Modal isOpen onClose={onKeepEditing} title="Leave without saving?" size="sm">
      <p className="text-sm">Your changes to {panelName} are not saved yet. If you leave now, they are lost.</p>
      <div className="flex justify-end gap-2 pt-5">
        <Button type="button" variant="outline" onClick={onDiscard}>
          Leave without saving
        </Button>
        <Button type="button" onClick={onKeepEditing}>
          Keep editing
        </Button>
      </div>
    </Modal>
  );
}
