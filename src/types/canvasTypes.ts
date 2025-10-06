import type * as Fabric from 'fabric';

export type ToolType = 'select' | 'pen' | 'eraser' | 'rectangle' | 'circle' | 'triangle' | 'line' | 'text';

export interface CanvasData {
  objects: any[];
  background: string;
  width: number;
  height: number;
}

export interface CanvasEditorRef {
  saveCanvas: () => Promise<void>;
}

export interface CanvasEditorProps {
  canvasId: string;
  initialData?: Partial<CanvasData>;
}

export interface CanvasDocument {
  id: string;
  data: CanvasData;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface FabricCanvasObject extends Fabric.Object {
  id?: string;
  type: string;
  [key: string]: any;
}


// Add this instead:
export interface CanvasData {
  objects: any[];
  background: string;
  width: number;
  height: number;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ToolbarProps {
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  color: string;
  onColorChange: (color: string) => void;
  brushWidth: number;
  onBrushWidthChange: (width: number) => void;
}

import type { FabricObject } from 'fabric';

export interface PropertiesPanelProps {
  selectedObject: FabricObject | null;
  onPropertyChange: (property: string, value: any) => void;
  color: string;
  onColorChange: (color: string) => void;
}