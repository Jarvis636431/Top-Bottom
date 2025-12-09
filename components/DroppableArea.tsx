import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface Props {
  id: string;
  className?: string;
  children: React.ReactNode;
}

export const DroppableArea: React.FC<Props> = ({ id, className, children }) => {
  const { setNodeRef } = useDroppable({
    id,
  });

  return (
    <div ref={setNodeRef} className={className}>
      {children}
    </div>
  );
};