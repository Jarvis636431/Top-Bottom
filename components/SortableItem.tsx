import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X } from 'lucide-react';
import { TierItem } from '../types';

interface Props {
  item: TierItem;
  onRemove?: (id: string) => void;
  isOverlay?: boolean;
}

export const SortableItem: React.FC<Props> = ({ item, onRemove, isOverlay = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: item.id, disabled: isOverlay });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const baseClasses = "relative group flex items-center justify-center rounded-lg overflow-hidden shadow-md border border-white/10 select-none cursor-grab active:cursor-grabbing touch-none";
  const sizeClasses = "w-24 h-24 sm:w-28 sm:h-28";
  
  // Dynamic background for text items
  const bgClasses = item.type === 'text' 
    ? "bg-slate-800 hover:bg-slate-700 text-white p-2 text-center text-sm font-medium break-words leading-tight" 
    : "bg-black";

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`${baseClasses} ${sizeClasses} ${bgClasses} ${isOverlay ? 'scale-105 shadow-2xl ring-2 ring-indigo-500 z-50 cursor-grabbing' : ''}`}
    >
      {item.type === 'image' ? (
        <img 
          src={item.content} 
          alt="Tier Item" 
          className="w-full h-full object-cover pointer-events-none" 
        />
      ) : (
        <span className="line-clamp-3">{item.content}</span>
      )}

      {/* Remove Button (Only show on hover and if not dragging/overlay) */}
      {!isOverlay && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation(); // Prevent drag start
            onRemove(item.id);
          }}
          className="absolute top-1 right-1 bg-red-500/80 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
};
