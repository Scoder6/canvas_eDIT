import React, { useState, useEffect } from 'react';
import { Box, TextField, Typography, Divider } from '@mui/material';
import { ChromePicker, ColorResult } from 'react-color';
import type { PropertiesPanelProps } from '../../types/canvasTypes';
import type { FabricObject } from 'fabric'; // Add this import

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedObject,
  onPropertyChange,
  color,
  onColorChange,
}) => {
  const [localValues, setLocalValues] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    angle: 0,
    strokeWidth: 1,
    text: '',
  });

  const [currentObjectId, setCurrentObjectId] = useState<string>('');

  // Update local values when selected object changes
  useEffect(() => {
    if (selectedObject) {
      const fabricObject = selectedObject as FabricObject;
      const objectId = (fabricObject as any).id || fabricObject.toObject?.().id || '';
      
      // Only update if it's a different object
      if (objectId !== currentObjectId) {
        setCurrentObjectId(objectId);
        setLocalValues({
          left: Math.round(fabricObject.left || 0),
          top: Math.round(fabricObject.top || 0),
          width: Math.round(fabricObject.width * (fabricObject.scaleX || 1) || 0),
          height: Math.round(fabricObject.height * (fabricObject.scaleY || 1) || 0),
          angle: Math.round(fabricObject.angle || 0),
          strokeWidth: fabricObject.strokeWidth || 1,
          text: (fabricObject as any).text || '',
        });
      }
    } else {
      // Reset when no object is selected
      setCurrentObjectId('');
      setLocalValues({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        angle: 0,
        strokeWidth: 1,
        text: '',
      });
    }
  }, [selectedObject, currentObjectId]);

  // Stop keyboard events from propagating to canvas
  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
  };

  if (!selectedObject) {
    return (
      <Box
        sx={{
          width: 300,
          backgroundColor: '#f5f5f5',
          padding: 2,
          borderLeft: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography color="text.secondary">No object selected</Typography>
      </Box>
    );
  }

  const fabricObject = selectedObject as FabricObject;

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValues(prev => ({ ...prev, text: newValue }));
    
    if (fabricObject.type === 'i-text' || fabricObject.type === 'textbox') {
      onPropertyChange('text', newValue);
    }
  };

  const handleColorChange = (color: ColorResult) => {
    onPropertyChange('fill', color.hex);
    onColorChange(color.hex);
  };

  const handleNumberChange = (property: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setLocalValues(prev => ({ ...prev, [property]: value }));
    }
  };

  const handleNumberBlur = (property: string) => (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      onPropertyChange(property, value);
    }
  };

  const handleKeyPress = (property: string) => (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      const value = parseFloat((e.target as HTMLInputElement).value);
      if (!isNaN(value)) {
        onPropertyChange(property, value);
      }
    }
  };

  const objectType = fabricObject.type || 'object';
  const displayText = fabricObject.type ? 
    fabricObject.type.charAt(0).toUpperCase() + fabricObject.type.slice(1) : 
    'Object';

  return (
    <Box
      sx={{
        width: 300,
        backgroundColor: '#f5f5f5',
        padding: 2,
        overflowY: 'auto',
        borderLeft: '1px solid #e0e0e0',
      }}
      onKeyDown={handleKeyDown}
    >
      <Typography variant="h6" gutterBottom color="text.primary">
        {displayText} Properties
      </Typography>
      
      <Divider sx={{ my: 2 }} />

      {(objectType === 'i-text' || objectType === 'textbox') && (
        <TextField
          fullWidth
          label="Text"
          value={localValues.text}
          onChange={handleTextChange}
          onBlur={() => onPropertyChange('text', localValues.text)}
          onKeyDown={handleKeyDown}
          margin="normal"
          variant="outlined"
          size="small"
        />
      )}

      <Box sx={{ mt: 2, mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom color="text.primary">
          Fill Color
        </Typography>
        <ChromePicker
          color={typeof fabricObject.fill === 'string' ? fabricObject.fill : color}
          onChangeComplete={handleColorChange}
          disableAlpha
        />
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom color="text.primary">
          Position
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="X"
            type="number"
            value={localValues.left}
            onChange={handleNumberChange('left')}
            onBlur={handleNumberBlur('left')}
            onKeyPress={handleKeyPress('left')}
            onKeyDown={handleKeyDown}
            size="small"
            fullWidth
          />
          <TextField
            label="Y"
            type="number"
            value={localValues.top}
            onChange={handleNumberChange('top')}
            onBlur={handleNumberBlur('top')}
            onKeyPress={handleKeyPress('top')}
            onKeyDown={handleKeyDown}
            size="small"
            fullWidth
          />
        </Box>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom color="text.primary">
          Size
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Width"
            type="number"
            value={localValues.width}
            onChange={handleNumberChange('width')}
            onBlur={handleNumberBlur('width')}
            onKeyPress={handleKeyPress('width')}
            onKeyDown={handleKeyDown}
            size="small"
            fullWidth
          />
          <TextField
            label="Height"
            type="number"
            value={localValues.height}
            onChange={handleNumberChange('height')}
            onBlur={handleNumberBlur('height')}
            onKeyPress={handleKeyPress('height')}
            onKeyDown={handleKeyDown}
            size="small"
            fullWidth
          />
        </Box>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom color="text.primary">
          Rotation
        </Typography>
        <TextField
          fullWidth
          type="number"
          value={localValues.angle}
          onChange={handleNumberChange('angle')}
          onBlur={handleNumberBlur('angle')}
          onKeyPress={handleKeyPress('angle')}
          onKeyDown={handleKeyDown}
          size="small"
          inputProps={{ min: 0, max: 360 }}
        />
      </Box>
    </Box>
  );
};

export default PropertiesPanel;