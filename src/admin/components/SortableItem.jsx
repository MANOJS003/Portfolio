import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

/**
 * Wraps any child with drag-and-drop sortable behaviour.
 * Usage:
 *   <SortableItem id={uniqueId}>
 *     {(handleProps) => <YourCard dragHandleProps={handleProps} />}
 *   </SortableItem>
 *
 * Pass `gridItem` to disable the default flex row layout (e.g. for grid cards).
 */
export default function SortableItem({ id, children, gridItem = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  if (gridItem) {
    return (
      <div
        ref={setNodeRef}
        style={{ ...style, cursor: isDragging ? 'grabbing' : 'grab' }}
        {...attributes}
        {...listeners}
      >
        {children({ isDragging })}
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style} className="flex items-stretch gap-2">
      <button
        {...attributes}
        {...listeners}
        className="flex items-center px-1 text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing touch-none flex-shrink-0"
        title="Drag to reorder"
        type="button"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        {children()}
      </div>
    </div>
  );
}
