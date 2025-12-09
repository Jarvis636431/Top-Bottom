import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import { TierDefinition, TierItem } from '../types';

interface Props {
  tier: TierDefinition;
  items: TierItem[];
  onRemoveItem: (id: string) => void;
}

export const TierRow: React.FC<Props> = ({ tier, items, onRemoveItem }) => {
  const { setNodeRef } = useDroppable({
    id: tier.id,
  });

  return (
    <div className="flex w-full mb-4 rounded-xl overflow-hidden shadow-lg border border-white/5 bg-slate-900/50 backdrop-blur-sm min-h-[120px] sm:min-h-[140px]">
      {/* Label Section */}
      <div 
        className={`${tier.color} ${tier.textColor} w-24 sm:w-32 flex flex-col items-center justify-center p-2 text-center shrink-0 border-r border-black/20`}
      >
        <span className="text-2xl sm:text-3xl font-black uppercase tracking-wider leading-none">
          {tier.label}
        </span>
        <span className="text-[10px] sm:text-xs opacity-80 mt-1 font-medium">
          {tier.description}
        </span>
      </div>

      {/* Drop Zone */}
      <div 
        ref={setNodeRef}
        className="flex-1 p-3 bg-black/20 flex flex-wrap gap-3 items-center content-start min-w-0"
      >
        <SortableContext 
          id={tier.id} 
          items={items.map(i => i.id)} 
          strategy={horizontalListSortingStrategy}
        >
          {items.map((item) => (
            <SortableItem key={item.id} item={item} onRemove={onRemoveItem} />
          ))}
          
          {items.length === 0 && (
            <div className="w-full h-full flex items-center justify-center opacity-10 pointer-events-none">
              <span className="text-white text-sm font-bold uppercase tracking-widest">拖拽至此</span>
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
};
