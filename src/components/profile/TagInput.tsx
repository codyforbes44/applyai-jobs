import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, X } from 'lucide-react';

interface TagInputProps {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  variant?: 'default' | 'secondary' | 'outline';
}

export const TagInput = ({ values, onChange, placeholder, variant = 'default' }: TagInputProps) => {
  const [newValue, setNewValue] = useState('');

  const addValue = () => {
    if (!newValue.trim()) return;
    
    const trimmedValue = newValue.trim();
    if (!values.includes(trimmedValue)) {
      onChange([...values, trimmedValue]);
    }
    setNewValue('');
  };

  const removeValue = (valueToRemove: string) => {
    onChange(values.filter(value => value !== valueToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addValue();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder={placeholder}
          onKeyPress={handleKeyPress}
        />
        <Button onClick={addValue} size="sm">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((value, index) => (
          <Badge key={index} variant={variant} className="flex items-center gap-1">
            {value}
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 hover:bg-transparent"
              onClick={() => removeValue(value)}
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        ))}
      </div>
    </div>
  );
};