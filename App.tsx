import React, { useState, useRef } from 'react';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  DropAnimation,
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
  SortableContext,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { ImagePlus, Type, Trash2, GripHorizontal } from 'lucide-react';
import { TierDefinition, TierItem, TierMap } from './types';
import { TierRow } from './components/TierRow';
import { SortableItem } from './components/SortableItem';
import { DroppableArea } from './components/DroppableArea';

// --- Constants ---

const TIERS: TierDefinition[] = [
  { id: 'S', label: '夯', description: 'T0 - 绝对神级', color: 'bg-gradient-to-br from-rose-500 to-red-600', textColor: 'text-white' },
  { id: 'A', label: '顶级', description: 'T1 - 强力推荐', color: 'bg-gradient-to-br from-orange-400 to-orange-500', textColor: 'text-white' },
  { id: 'B', label: '人上人', description: 'T2 - 中流砥柱', color: 'bg-gradient-to-br from-amber-300 to-yellow-400', textColor: 'text-black' },
  { id: 'C', label: 'NPC', description: 'T3 - 路人水平', color: 'bg-gradient-to-br from-emerald-400 to-green-500', textColor: 'text-white' },
  { id: 'D', label: '拉', description: 'T4 - 下水道', color: 'bg-gradient-to-br from-slate-500 to-slate-600', textColor: 'text-white' },
];

const UNRANKED_ID = 'unranked';

// --- Helper Functions ---

const findContainer = (id: string, items: TierMap) => {
  if (id in items) {
    return id;
  }
  return Object.keys(items).find((key) => items[key].find((i) => i.id === id));
};

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5',
      },
    },
  }),
};

export default function App() {
  // --- State ---
  const [items, setItems] = useState<TierMap>({
    S: [],
    A: [],
    B: [],
    C: [],
    D: [],
    [UNRANKED_ID]: [],
  });
  
  const [activeId, setActiveId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Sensors ---
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Prevent accidental drags
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // --- Actions ---

  const handleAddText = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const newItem: TierItem = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: inputText.trim(),
    };

    setItems((prev) => ({
      ...prev,
      [UNRANKED_ID]: [...prev[UNRANKED_ID], newItem],
    }));
    setInputText('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newItem: TierItem = {
        id: `img-${Date.now()}`,
        type: 'image',
        content: url,
      };
      setItems((prev) => ({
        ...prev,
        [UNRANKED_ID]: [...prev[UNRANKED_ID], newItem],
      }));
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        next[key] = next[key].filter((item) => item.id !== id);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    if (window.confirm('确定要清空所有选项吗？')) {
      setItems({
        S: [], A: [], B: [], C: [], D: [], [UNRANKED_ID]: []
      });
    }
  };

  // --- Drag Handlers ---

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    const overId = over?.id;

    if (!overId || active.id === overId) return;

    const activeContainer = findContainer(active.id as string, items);
    const overContainer = findContainer(overId as string, items);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setItems((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.findIndex((i) => i.id === active.id);
      const overIndex = overItems.findIndex((i) => i.id === overId);

      let newIndex;
      if (overId in prev) {
        newIndex = overItems.length + 1;
      } else {
        const isBelowOverItem =
          over &&
          active.rect.current.translated &&
          active.rect.current.translated.top > over.rect.top + over.rect.height;

        const modifier = isBelowOverItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
      }

      return {
        ...prev,
        [activeContainer]: [
          ...prev[activeContainer].filter((item) => item.id !== active.id),
        ],
        [overContainer]: [
          ...prev[overContainer].slice(0, newIndex),
          activeItems[activeIndex],
          ...prev[overContainer].slice(newIndex, prev[overContainer].length),
        ],
      };
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeContainer = findContainer(active.id as string, items);
    const overContainer = over ? findContainer(over.id as string, items) : null;

    if (
      activeContainer &&
      overContainer &&
      activeContainer === overContainer
    ) {
      const activeIndex = items[activeContainer].findIndex((i) => i.id === active.id);
      const overIndex = items[overContainer].findIndex((i) => i.id === over.id);

      if (activeIndex !== overIndex) {
        setItems((prev) => ({
          ...prev,
          [activeContainer]: arrayMove(prev[activeContainer], activeIndex, overIndex),
        }));
      }
    }

    setActiveId(null);
  };

  // --- Rendering Helpers ---
  const activeItem = activeId
    ? Object.values(items).flat().find((i) => i.id === activeId)
    : null;

  return (
    <div className="min-h-screen pb-20 px-4 pt-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 mb-2">
          夯到拉
        </h1>
        <p className="text-slate-400">万物皆可分级的终极排位神器</p>
      </header>

      {/* Input Section */}
      <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-4 md:p-6 mb-8 border border-white/5 shadow-xl">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          
          {/* Text Input */}
          <form onSubmit={handleAddText} className="flex-1 w-full flex gap-2">
            <div className="relative flex-1">
              <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="输入选项名称 (例如: 宫保鸡丁)"
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-lg shadow-purple-500/20 flex items-center justify-center"
            >
              添加
            </button>
          </form>

          <div className="w-px h-10 bg-slate-700 hidden md:block"></div>

          {/* Image Upload */}
          <div className="w-full md:w-auto flex gap-2">
             <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-6 rounded-xl transition-colors border border-slate-600"
            >
              <ImagePlus size={20} />
              <span>上传图片</span>
            </button>
            <button
               onClick={handleClearAll}
               className="flex-none flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 p-3 rounded-xl transition-colors border border-red-500/30"
               title="清空所有"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="space-y-4">
          {/* Tiers */}
          {TIERS.map((tier) => (
            <TierRow
              key={tier.id}
              tier={tier}
              items={items[tier.id]}
              onRemoveItem={handleRemoveItem}
            />
          ))}

          {/* Unranked Pool */}
          <div className="mt-8">
            <h3 className="text-slate-400 font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
              <GripHorizontal size={18} />
              待分级选项 ({items[UNRANKED_ID].length})
            </h3>
            
            <DroppableArea 
              id={UNRANKED_ID}
              className="bg-slate-800/30 border-2 border-dashed border-slate-700 rounded-xl p-4 min-h-[140px] flex flex-wrap gap-4"
            >
              <SortableContext 
                id={UNRANKED_ID}
                items={items[UNRANKED_ID].map(i => i.id)}
                strategy={rectSortingStrategy}
              >
                {items[UNRANKED_ID].map((item) => (
                  <SortableItem key={item.id} item={item} onRemove={handleRemoveItem} />
                ))}
                {items[UNRANKED_ID].length === 0 && (
                  <div className="w-full flex items-center justify-center opacity-30 text-slate-400 text-sm font-medium">
                    添加内容到此处开始分级
                  </div>
                )}
              </SortableContext>
            </DroppableArea>
          </div>
        </div>

        <DragOverlay dropAnimation={dropAnimation}>
          {activeItem ? <SortableItem item={activeItem} isOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}