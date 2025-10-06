import React, { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  Canvas,
  Object as FabricObject,
  IText,
  Rect,
  Circle,
  PencilBrush,
  Triangle, 
  Line
} from 'fabric';
import { saveCanvas } from '../../services/canvasService';
import type { ToolType, CanvasEditorProps, CanvasEditorRef } from '../../types/canvasTypes'; // Import from types
import Toolbar from './Toolbar';
import PropertiesPanel from './PropertiesPanel';

const CanvasEditor = forwardRef<CanvasEditorRef, CanvasEditorProps>(({ canvasId, initialData }, ref) => {

  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [color, setColor] = useState<string>('#000000');
  const [brushWidth, setBrushWidth] = useState<number>(5);
  const [selectedObject, setSelectedObject] = useState<FabricObject | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

// Update the saveCanvas method to track saving state
useImperativeHandle(ref, () => ({
  saveCanvas: async (): Promise<void> => {
    if (canvas && canvasId) {
      try {
        canvas.renderAll();
        const canvasData = canvas.toJSON();
        
        // Debug: Check what's actually in canvasData
        console.log('🔍 CanvasData before saving:', canvasData);
        console.log('🔍 Objects in canvasData:', canvasData.objects?.length || 0);
        
        await saveCanvas(canvasId, canvasData);
        console.log('✅ Manual save successful');
      } catch (error) {
        console.error('❌ Manual save failed:', error);
        throw error;
      }
    }
  }
}));

// Check Firebase connection status
useEffect(() => {
  const checkFirebaseConnection = () => {
    // Check if we're using a real Firestore canvas (not mock)
    const isRealFirestoreCanvas = !!(canvasId && !canvasId.startsWith('mock-'));
    setIsFirebaseConnected(isRealFirestoreCanvas);
    console.log('Canvas connection status:', 
      isRealFirestoreCanvas ? '✅ Firestore Connected' : '⚠️ Using Local Storage');
  };

  checkFirebaseConnection();
}, [canvasId]);

// Setup auto-save function
// Setup auto-save function
const setupAutoSave = useCallback((canvasInstance: Canvas) => {
  if (saveIntervalRef.current) {
    clearInterval(saveIntervalRef.current);
  }
  
  saveIntervalRef.current = setInterval(() => {
    if (canvasInstance && canvasId) {
      try {
        // Only save if there are actual changes
        canvasInstance.renderAll();
        const canvasData = canvasInstance.toJSON();
        
        // Only save if there are objects or meaningful changes
        if (canvasData.objects && canvasData.objects.length > 0) {
          saveCanvas(canvasId, canvasData).then(() => {
            console.log('💾 Auto-saved, objects:', canvasData.objects.length);
          }).catch(error => {
            console.warn('⚠️ Auto-save failed:', error);
          });
        }
      } catch (error) {
        console.error('Error in auto-save:', error);
      }
    }
  }, 5000); // Increased to 5 seconds to reduce interference
}, [canvasId]);

  // Save to history function
// Save to history function - modified to handle eraser properly
const saveToHistory = useCallback(() => {
  if (!canvas) return;
  
  // Don't save history for continuous drawing/erasing operations
  // Only save when meaningful changes occur
  const currentState = JSON.stringify(canvas.toJSON());
  setHistory(prev => {
    const newHistory = prev.slice(0, historyIndex + 1);
    
    // Only add to history if it's significantly different from last state
    if (newHistory.length === 0 || newHistory[newHistory.length - 1] !== currentState) {
      newHistory.push(currentState);
      return newHistory.slice(-50);
    }
    return newHistory;
  });
  setHistoryIndex(prev => Math.min(prev + 1, 49));
}, [canvas, historyIndex]);
  // Undo functionality
  const undo = useCallback(() => {
    if (!canvas || historyIndex <= 0) return;
    
    const newIndex = historyIndex - 1;
    const state = history[newIndex];
    
    canvas.loadFromJSON(JSON.parse(state), () => {
      canvas.renderAll();
      setHistoryIndex(newIndex);
    });
  }, [canvas, history, historyIndex]);

  // Redo functionality  
  const redo = useCallback(() => {
    if (!canvas || historyIndex >= history.length - 1) return;
    
    const newIndex = historyIndex + 1;
    const state = history[newIndex];
    
    canvas.loadFromJSON(JSON.parse(state), () => {
      canvas.renderAll();
      setHistoryIndex(newIndex);
    });
  }, [canvas, history, historyIndex]);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const initCanvas = new Canvas(canvasRef.current, {
      width: window.innerWidth - 380,
      height: window.innerHeight - 120,
      backgroundColor: '#ffffff',
      selection: true,
      isDrawingMode: false,
    });

    // Initialize free drawing brush
    const brush = new PencilBrush(initCanvas);
    brush.width = brushWidth;
    brush.color = color;
    initCanvas.freeDrawingBrush = brush;

    setCanvas(initCanvas);

    // Add keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!initCanvas) return;
        
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      
      const activeObject = initCanvas.getActiveObject();
      
      // Only delete with Delete key, NOT Backspace
      if (e.key === 'Delete' && activeObject) { // CHANGED: Only 'Delete' key
        // Check if it's an IText object and if it's in editing mode
        const isEditingText = activeObject.type === 'i-text' && (activeObject as any).isEditing;
        
        if (!isEditingText) {
          initCanvas.remove(activeObject);
          initCanvas.renderAll();
          saveToHistory();
          if (canvasId) {
            saveCanvas(canvasId, initCanvas.toJSON());
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Cleanup
      return () => {
        initCanvas.dispose();
        if (saveIntervalRef.current) {
          clearInterval(saveIntervalRef.current);
        }
        window.removeEventListener('keydown', handleKeyDown);
      };
  }, []);

  // Add double-click text editing
// Fix the object tracking useEffect - add proper dependencies
useEffect(() => {
  if (!canvas) return;

  const trackObjectChanges = () => {
    const objects = canvas.getObjects();
    console.log('📊 Current canvas objects:', objects.length);
  };

  // Track all object events
  const handleObjectAdded = () => {
    console.log('➕ Object added to canvas');
    trackObjectChanges();
  };

  const handleObjectRemoved = () => {
    console.log('➖ Object removed from canvas');
    trackObjectChanges();
  };

  canvas.on('object:added', handleObjectAdded);
  canvas.on('object:removed', handleObjectRemoved);

  return () => {
    canvas.off('object:added', handleObjectAdded);
    canvas.off('object:removed', handleObjectRemoved);
  };
}, [canvas]); // Only depend on canvas, not on internal state

  // Update brush properties when color or brushWidth changes
  useEffect(() => {
    if (!canvas || !canvas.freeDrawingBrush) return;
    
    canvas.freeDrawingBrush.width = brushWidth;
    canvas.freeDrawingBrush.color = color;
  }, [canvas, brushWidth, color]);

// Load canvas data if exists
// Load canvas data if exists
// Load canvas data only once when component mounts
useEffect(() => {
  if (!canvas || !canvasId) return;

  const loadCanvasData = async () => {
    try {
      console.log('🎨 Initial canvas data loading...');
      
      // Only load initial data if we have objects and canvas is empty
      const currentObjects = canvas.getObjects();
      
      if (initialData?.objects && initialData.objects.length > 0 && currentObjects.length === 0) {
        console.log('📥 Loading from initialData:', initialData.objects.length, 'objects');
        
        // Clear the canvas first
        canvas.clear();
        
        // Set background
        if (initialData.background) {
          canvas.backgroundColor = initialData.background;
        }
        
        // Set dimensions
        if (initialData.width && initialData.height) {
          canvas.setDimensions({
            width: initialData.width,
            height: initialData.height
          });
        }

        // Use Fabric.js loadFromJSON to properly load all objects
        await new Promise((resolve) => {
          canvas.loadFromJSON({
            objects: initialData.objects,
            background: initialData.background || '#ffffff',
          }, () => {
            console.log('✅ Canvas loaded from initialData');
            canvas.renderAll();
            resolve(true);
          });
        });
      } else {
        console.log('🆕 Starting with current canvas state');
      }

      // Setup auto-save and history
      setupAutoSave(canvas);
      saveToHistory();
      
    } catch (error) {
      console.error('❌ Error loading canvas data:', error);
      setupAutoSave(canvas);
    }
  };

  loadCanvasData();

  // Set up event listeners
  const handleSelection = (e: any) => {
    if (e.selected && e.selected.length === 1) {
      setSelectedObject(e.selected[0]);
      if (e.selected[0].fill) {
        setColor(e.selected[0].fill as string);
      }
    } else {
      setSelectedObject(null);
    }
  };
  
  canvas.on('selection:created', handleSelection);
  canvas.on('selection:updated', handleSelection);
  canvas.on('selection:cleared', () => setSelectedObject(null));
  
  // History tracking
  canvas.on('object:added', saveToHistory);
  canvas.on('object:modified', saveToHistory);
  canvas.on('object:removed', saveToHistory);
  canvas.on('path:created', saveToHistory);

  // Set up window resize handler
  const handleResize = () => {
    if (canvas) {
      canvas.setDimensions({
        width: window.innerWidth - 380,
        height: window.innerHeight - 120
      });
      canvas.renderAll();
    }
  };

  window.addEventListener('resize', handleResize);
  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, [canvas, canvasId, setupAutoSave, saveToHistory]); // Remove initialData from dependencies

// Debug useEffect to see what data we're receiving
useEffect(() => {
  console.log('🔍 InitialData received in CanvasEditor:', initialData);
  console.log('🔍 Objects count:', initialData?.objects?.length);
  if (initialData?.objects) {
    console.log('🔍 Object types:', initialData.objects.map((obj: any) => obj.type));
  }
  
  // Don't reload the canvas here - just log the data
}, [initialData]);

  const handleAddShape = useCallback((shape: ToolType) => {
    if (!canvas) return;
    
    // Clear any existing mouse listeners first
    canvas.off('mouse:down');
    
    // Set canvas to selection mode first
    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'crosshair';
    
    // Store the shape type to create
    let shapeToCreate = shape;
    
    // Single click handler for shape placement
    const handleCanvasClick = (e: any) => {
      // Only proceed if it's a simple click (not on an existing object)
      if (e.target) {
        // If user clicked on an existing object, don't create new shape
        canvas.off('mouse:down', handleCanvasClick);
        setActiveTool('select');
        canvas.defaultCursor = 'default';
        return;
      }
      
      const pointer = canvas.getPointer(e.e);
      
      let object: any;
      const defaultProps = {
        left: pointer.x,
        top: pointer.y,
        fill: color,
        stroke: '#000000',
        strokeWidth: 1,
        selectable: true,
      };
  
      switch (shapeToCreate) {
        case 'rectangle':
          object = new Rect({
            ...defaultProps,
            width: 100,
            height: 100,
          });
          break;
        case 'triangle':
          object = new Triangle({
            ...defaultProps,
            width: 100,
            height: 100,
          });
          break;
        case 'line':
          object = new Line([pointer.x, pointer.y, pointer.x + 100, pointer.y], {
            ...defaultProps,
            stroke: color,
            strokeWidth: brushWidth,
            fill: 'transparent',
          });
          break;
        case 'circle':
          object = new Circle({
            ...defaultProps,
            radius: 50,
            left: pointer.x - 50,
            top: pointer.y - 50,
          });
          break;
          case 'text':
            object = new IText('Double click to edit', {
              ...defaultProps,
              fontSize: 20,
              width: 200,
              fontFamily: 'Arial',
              textAlign: 'left',
              originX: 'left',
              originY: 'top',
              stroke: null, // ADD THIS - Remove any stroke
              strokeWidth: 0, // ADD THIS - Ensure no stroke width
            });
            break;
        default:
          return;
      }
      
      // Add unique ID to object for better tracking
      object.set('id', `obj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
      
      canvas.add(object);
      canvas.setActiveObject(object);
      setSelectedObject(object);
      canvas.renderAll();
      
      // Clean up the click handler
      canvas.off('mouse:down', handleCanvasClick);
      
      // Return to select tool
      setActiveTool('select');
      canvas.isDrawingMode = false;
      canvas.selection = true;
      canvas.defaultCursor = 'default';
      
      if (canvasId) {
        saveCanvas(canvasId, canvas.toJSON());
      }
    };
    
    // Add the click listener
    canvas.on('mouse:down', handleCanvasClick);
  }, [canvas, color, canvasId, brushWidth]);

  const handleToolChange = useCallback((tool: ToolType) => {
    if (!canvas) return;
    
    setActiveTool(tool);
    
    // Clear ALL existing mouse event listeners first
    canvas.off('mouse:down');
    canvas.off('mouse:up');
    canvas.off('mouse:move');
    
    // Reset canvas to default state first
    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';
    
    if (tool === 'pen') {
      canvas.isDrawingMode = true;
      canvas.defaultCursor = 'crosshair';
      canvas.selection = false;
      if (canvas.freeDrawingBrush) {
        canvas.freeDrawingBrush.width = brushWidth;
        canvas.freeDrawingBrush.color = color;
      }
    } else if (tool === 'eraser') {
      canvas.isDrawingMode = false;
      canvas.selection = false;
      canvas.defaultCursor = 'crosshair';
      
      // Real eraser functionality - remove objects under cursor
      const eraserHandler = (e: any) => {
        if (e.target && canvas) {
          // Remove the object that was clicked
          canvas.remove(e.target);
          canvas.renderAll();
          setSelectedObject(null);
          saveToHistory();
          if (canvasId) {
            saveCanvas(canvasId, canvas.toJSON());
          }
        }
      };
      
      canvas.on('mouse:down', eraserHandler);
      
      // Also allow dragging to erase multiple objects
      let isErasing = false;
      
      canvas.on('mouse:down', () => {
        isErasing = true;
      });
      
      canvas.on('mouse:move', (e: any) => {
        if (isErasing && e.target) {
          canvas.remove(e.target);
          canvas.renderAll();
          setSelectedObject(null);
          saveToHistory();
          if (canvasId) {
            saveCanvas(canvasId, canvas.toJSON());
          }
        }
      });
      
      canvas.on('mouse:up', () => {
        isErasing = false;
      });
    }// For other tools (select, shapes), the default state is already set
  }, [canvas, brushWidth, color, canvasId, saveToHistory]);

const handlePropertyChange = useCallback((property: string, value: string | number) => {
  if (!canvas) return;
  
  const activeObject = canvas.getActiveObject();
  if (!activeObject) return;

  // Store the current active object before changes
  const currentActiveObject = activeObject;

  activeObject.set(property, value);
  canvas.renderAll();

  // Force re-selection to maintain the selection state
  canvas.discardActiveObject();
  canvas.setActiveObject(currentActiveObject);
  setSelectedObject(currentActiveObject);
  canvas.renderAll();

  if (canvasId) {
    saveCanvas(canvasId, canvas.toJSON());
  }
}, [canvas, canvasId]);

return (
  <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
    <Toolbar 
      activeTool={activeTool}
      onToolChange={(tool) => {
        setActiveTool(tool);
        if (['rectangle', 'circle', 'triangle', 'line', 'text'].includes(tool)) {
          handleAddShape(tool as 'rectangle' | 'circle' | 'triangle' | 'line' | 'text');
        } else {
          handleToolChange(tool);
        }
      }}
      color={color}
      onColorChange={setColor}
      brushWidth={brushWidth}
      onBrushWidthChange={setBrushWidth}
    />
    
    <div style={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#f8f9fa',
      overflow: 'hidden'
    }}>
      {/* Connection Status Bar */}
     {/* Connection Status Bar */}
<div style={{
  padding: '8px 16px',
  backgroundColor: isFirebaseConnected ? '#d4edda' : '#fff3cd',
  borderBottom: '1px solid #c3e6cb',
  fontSize: '14px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
}}>
  <div style={{
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: isFirebaseConnected ? '#28a745' : '#ffc107'
  }}></div>
  <span style={{
    color: isFirebaseConnected ? '#155724' : '#856404',
    fontWeight: '500'
  }}>
    {isFirebaseConnected ? '✅ Firestore Connected' : '⚠️ Using Local Storage'}
  </span>
</div>
      
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        overflow: 'hidden'
      }}>
          <div style={{
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden',
            backgroundColor: '#ffffff'
          }}>
            <canvas ref={canvasRef} />
          </div>
        </div>
      </div>
      
      {selectedObject && (
        <PropertiesPanel
          selectedObject={selectedObject as any}
          onPropertyChange={handlePropertyChange}
          color={color}
          onColorChange={setColor}
        />
      )}
    </div>
  )})

export default CanvasEditor;