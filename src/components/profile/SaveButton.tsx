import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';

interface SaveButtonProps {
  onSave: () => void;
  saving: boolean;
}

export const SaveButton = ({ onSave, saving }: SaveButtonProps) => {
  return (
    <div className="flex justify-end">
      <Button 
        onClick={onSave} 
        disabled={saving} 
        size="lg"
        className="bg-gradient-to-r from-primary to-primary-glow text-white min-h-[44px]"
      >
        <Save className="h-4 w-4 mr-2" />
        {saving ? 'Saving...' : 'Save Profile'}
      </Button>
    </div>
  );
};