
import React from "react";
import { Input } from "@/components/ui/input";

interface NotesInputProps {
  visible: boolean;
  notes: string;
  onChange: (notes: string) => void;
}

const NotesInput: React.FC<NotesInputProps> = ({ visible, notes, onChange }) => {
  if (!visible) return null;
  
  return (
    <Input
      value={notes}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Adicionar notas..."
      className="ios-input"
    />
  );
};

export default NotesInput;
