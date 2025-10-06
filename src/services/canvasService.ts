import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  serverTimestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from './firebase';
import type { CanvasData } from '../types/canvasTypes';

const mockCanvasStore: Record<string, any> = {};
// let firebaseWorking = false;

const testFirebase = async (): Promise<boolean> => {
  try {
    const testRef = doc(collection(db, '_test_connection'));
    await setDoc(testRef, { test: true, timestamp: serverTimestamp() });
    // firebaseWorking = true;
    console.log('✅ Firebase is working');
    return true;
  } catch (error) {
    console.log('❌ Firebase not working, using mock data');
    // firebaseWorking = false;
    return false;
  }
};

testFirebase();

export const createNewCanvas = async (): Promise<string> => {
  console.log('Creating new canvas...');
  try {
    const newCanvasRef = doc(collection(db, 'canvases'));
    const canvasData: DocumentData = {
      id: newCanvasRef.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: 'anonymous',
      data: {
        objects: [],
        background: '#ffffff',
        width: 1200,
        height: 800
      }
    };

    await setDoc(newCanvasRef, canvasData);
    console.log('✅ Canvas created in Firestore:', newCanvasRef.id);
    return newCanvasRef.id;
  } catch (error) {
    console.log('❌ Firestore create failed, using mock');
    
    // Fallback to mock data
    const canvasId = `mock-${Date.now()}`;
    const now = new Date().toISOString();
    mockCanvasStore[canvasId] = {
      id: canvasId,
      data: {
        objects: [],
        background: '#ffffff',
        width: 1200,
        height: 800
      },
      createdAt: now,
      updatedAt: now,
      createdBy: 'mock-user'
    };
    console.log('✅ Mock canvas created:', canvasId);
    return canvasId;
  }
};

function sanitizeCanvasData(canvasData: any): any {
  if (!canvasData || !canvasData.objects) return canvasData;
  
  const sanitizedObjects = canvasData.objects.map((obj: any) => {
    // For path objects (pen drawings), ensure they have proper visibility
    if (obj.type === 'path' || obj.type === 'Path') {
      const cleanObj: any = {};
      const pathProps = ['type', 'left', 'top', 'stroke', 'strokeWidth', 'strokeLineCap', 'strokeLineJoin'];
      
      pathProps.forEach(prop => {
        if (obj[prop] !== undefined && obj[prop] !== null) {
          cleanObj[prop] = obj[prop];
        }
      });
      
      // Ensure path has proper stroke color and width
      if (!cleanObj.stroke || cleanObj.stroke === 'transparent') {
        cleanObj.stroke = '#000000'; // Default to black
      }
      if (!cleanObj.strokeWidth) {
        cleanObj.strokeWidth = 5; // Default stroke width
      }
      
      // Store a simplified version of the path
      if (obj.path && Array.isArray(obj.path)) {
        cleanObj.path = obj.path.map((point: any) => {
          if (Array.isArray(point)) {
            // Convert each point to a simple array of numbers
            return point.map((coord: any) => typeof coord === 'number' ? coord : 0);
          }
          return point;
        }).filter((point: any) => point && point.length > 0);
      }
      
      return null;
    }
    
    // For line objects, ensure they have proper visibility
    if (obj.type === 'line' || obj.type === 'Line') {
      const cleanObj: any = {};
      const lineProps = ['type', 'left', 'top', 'x1', 'y1', 'x2', 'y2', 'stroke', 'strokeWidth'];
      
      lineProps.forEach(prop => {
        if (obj[prop] !== undefined && obj[prop] !== null) {
          cleanObj[prop] = obj[prop];
        }
      });
      
      // Ensure line has proper stroke color and width
      if (!cleanObj.stroke || cleanObj.stroke === 'transparent') {
        cleanObj.stroke = '#000000'; // Default to black
      }
      if (!cleanObj.strokeWidth) {
        cleanObj.strokeWidth = 5; // Default stroke width
      }
      
      return cleanObj;
    }
    
    // For other objects, keep only simple properties
    const cleanObj: any = {};
    const simpleProps = ['type', 'left', 'top', 'width', 'height', 'fill', 'stroke', 'strokeWidth', 'text', 'fontSize', 'fontFamily', 'radius', 'angle', 'scaleX', 'scaleY'];
    
    simpleProps.forEach(prop => {
      if (obj[prop] !== undefined && obj[prop] !== null) {
        // Convert 'transparent' to a valid color
        if (prop === 'fill' || prop === 'stroke') {
          cleanObj[prop] = obj[prop] === 'transparent' ? '#000000' : obj[prop];
        } else {
          cleanObj[prop] = obj[prop];
        }
      }
    });
    
    return cleanObj;
  }).filter((obj: any) => obj !== null);
  
  return {
    objects: sanitizedObjects,
    background: canvasData.background || '#ffffff',
    width: canvasData.width || 1200,
    height: canvasData.height || 800
  };
}

export const saveCanvas = async (canvasId: string, canvasData: any): Promise<void> => {
  console.log('💾 Saving canvas - Objects count:', canvasData.objects?.length || 0);
  
  try {
    const canvasRef = doc(db, 'canvases', canvasId);
    
    // Sanitize the data before saving to Firestore
    const sanitizedData = sanitizeCanvasData(canvasData);
    
    console.log('📤 Saving to Firestore - Sanitized objects:', sanitizedData.objects.length);
    
    await updateDoc(canvasRef, {
      'data': sanitizedData,
      'updatedAt': serverTimestamp()
    });
    
    console.log('✅ Successfully saved to Firestore');
    
  } catch (error) {
    console.error('❌ Firestore save failed:', error);
  }
};

export const loadCanvas = async (canvasId: string): Promise<CanvasData | null> => {
  console.log('🔄 Loading canvas:', canvasId);
  
  try {
    const canvasRef = doc(db, 'canvases', canvasId);
    const docSnap = await getDoc(canvasRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      console.log('✅ Loaded from Firestore - Full document:', data);
      
      // Extract the canvas data from the 'data' field
      const canvasData = data.data;
      console.log('✅ Canvas data from Firestore:', canvasData);
      console.log('✅ Objects count from Firestore:', canvasData?.objects?.length || 0);
      
      if (canvasData) {
        return {
          objects: canvasData.objects || [],
          background: canvasData.background || '#ffffff',
          width: canvasData.width || 1200,
          height: canvasData.height || 800,
          id: docSnap.id,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date()
        };
      }
    } else {
      console.log('📝 No canvas found in Firestore for ID:', canvasId);
      return null;
    }
  } catch (error) {
    console.log('❌ Firestore load failed:', error);
    
    // Only use mock data for mock canvas IDs
    if (canvasId.startsWith('mock-')) {
      const canvas = mockCanvasStore[canvasId];
      if (canvas) {
        console.log('✅ Loaded from mock store:', canvasId);
        return {
          ...canvas.data,
          id: canvas.id,
          createdAt: new Date(canvas.createdAt),
          updatedAt: new Date(canvas.updatedAt)
        };
      }
    }
  }
  
  return null;
};