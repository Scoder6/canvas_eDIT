import React from 'react';
import { Box, Button, Slider, Typography, Paper } from '@mui/material';
import {
  Mouse as SelectIcon,
  Create as PenIcon,
  Rectangle as RectangleIcon,
  Circle as CircleIcon,
  TextFields as TextIcon,
  AutoFixHigh as EraserIcon,
  ColorLens as ColorLensIcon,
  ChangeHistory as TriangleIcon,
  HorizontalRule as LineIcon,
  Brush as BrushIcon,
} from '@mui/icons-material';
import type { ToolbarProps, ToolType } from '../../types/canvasTypes';

const tools = [
  { id: 'select' as ToolType, label: 'Select', icon: <SelectIcon /> },
  { id: 'pen' as ToolType, label: 'Pen', icon: <PenIcon /> },
  { id: 'eraser' as ToolType, label: 'Eraser', icon: <EraserIcon /> },
  { id: 'rectangle' as ToolType, label: 'Rectangle', icon: <RectangleIcon /> },
  { id: 'circle' as ToolType, label: 'Circle', icon: <CircleIcon /> },
  { id: 'triangle' as ToolType, label: 'Triangle', icon: <TriangleIcon /> },
  { id: 'line' as ToolType, label: 'Line', icon: <LineIcon /> },
  { id: 'text' as ToolType, label: 'Text', icon: <TextIcon /> },
];

const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  onToolChange,
  color,
  onColorChange,
  brushWidth,
  onBrushWidthChange,
}) => {
  return (
    <Box
      sx={{
        width: 280, // Increased width for better visibility
        backgroundColor: '#f8f9fa',
        display: 'flex',
        flexDirection: 'column',
        padding: 2,
        gap: 3,
        borderRight: '1px solid #e0e0e0',
        height: '100vh',
        overflowY: 'auto',
        '&::-webkit-scrollbar': {
          width: 6,
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: '#c1c1c1',
          borderRadius: 3,
        },
        '&::-webkit-scrollbar-thumb:hover': {
          backgroundColor: '#a8a8a8',
        },
      }}
    >
      {/* Tools Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 2, 
          backgroundColor: 'white',
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'grey.100'
        }}
      >
        <Typography 
          variant="subtitle1" 
          sx={{ 
            fontWeight: 600, 
            mb: 2, 
            color: 'text.primary',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <BrushIcon fontSize="small" />
          Tools
        </Typography>
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1,
          width: '100%'
        }}>
          {tools.map((tool) => (
            <Button
              key={tool.id}
              variant={activeTool === tool.id ? 'contained' : 'outlined'}
              onClick={() => onToolChange(tool.id)}
              sx={{
                minWidth: 'auto',
                minHeight: 56,
                borderRadius: 1,
                flexDirection: 'column',
                padding: 1,
                '&:hover': {
                  backgroundColor: activeTool === tool.id ? 'primary.main' : 'action.hover',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease',
              }}
              title={tool.label}
            >
              <Box sx={{ fontSize: '20px' }}>
                {tool.icon}
              </Box>
              <Typography 
                variant="caption" 
                sx={{ 
                  mt: 0.5,
                  fontSize: '0.7rem',
                  fontWeight: activeTool === tool.id ? 600 : 400,
                  lineHeight: 1,
                  color: activeTool === tool.id ? 'white' : 'text.secondary'
                }}
              >
                {tool.label}
              </Typography>
            </Button>
          ))}
        </Box>
      </Paper>

      {/* Color and Settings Section */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 3,
        flexShrink: 0
      }}>
        {/* Color Picker */}
        <Paper 
          elevation={0} 
          sx={{ 
            p: 2, 
            backgroundColor: 'white',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'grey.100'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <ColorLensIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Color
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <input
              type="color"
              value={color}
              onChange={(e) => onColorChange(e.target.value)}
              style={{
                width: 50,
                height: 50,
                border: '2px solid #e0e0e0',
                borderRadius: 8,
                cursor: 'pointer',
                backgroundColor: '#ffffff',
                padding: 0,
              }}
            />
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" display="block" gutterBottom color="text.secondary">
                Selected Color
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600,
                  backgroundColor: '#f5f5f5',
                  padding: '4px 8px',
                  borderRadius: 1,
                  fontFamily: 'monospace'
                }}
              >
                {color.toUpperCase()}
              </Typography>
            </Box>
          </Box>
        </Paper>

{/* Brush Size - Show only for pen, not for eraser */}
{activeTool === 'pen' && (
  <Paper 
    elevation={0} 
    sx={{ 
      p: 2, 
      backgroundColor: 'white',
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'grey.100'
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <PenIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
        Pen Size
      </Typography>
    </Box>
    
    <Box sx={{ px: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Size:
        </Typography>
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: 600,
            backgroundColor: 'primary.main',
            color: 'white',
            padding: '2px 8px',
            borderRadius: 1,
            minWidth: 30,
            textAlign: 'center'
          }}
        >
          {brushWidth}px
        </Typography>
      </Box>
      
      <Slider
        value={brushWidth}
        onChange={(_: Event, value: number | number[]) => onBrushWidthChange(value as number)}
        min={1}
        max={50}
        step={1}
        aria-labelledby="brush-size-slider"
        sx={{
          color: 'primary.main',
          '& .MuiSlider-thumb': {
            width: 20,
            height: 20,
            backgroundColor: 'white',
            border: '2px solid currentColor',
            '&:hover': {
              boxShadow: '0 0 0 8px rgba(79, 70, 229, 0.16)',
            },
          },
          '& .MuiSlider-track': {
            height: 6,
          },
          '& .MuiSlider-rail': {
            height: 6,
            opacity: 0.3,
          },
        }}
      />
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          Small
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Medium
        </Typography>
      </Box>
    </Box>
    
    {/* Brush Preview */}
    <Box sx={{ mt: 2, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
      <Typography variant="caption" display="block" gutterBottom color="text.secondary">
        Preview:
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40 }}>
        <Box
          sx={{
            width: brushWidth,
            height: brushWidth,
            backgroundColor: color,
            borderRadius: '50%',
          }}
        />
      </Box>
    </Box>
  </Paper>
)}
        {/* Current Tool Info */}
        <Paper 
          elevation={0} 
          sx={{ 
            p: 2, 
            backgroundColor: 'primary.light',
            borderRadius: 2,
            color: 'white'
          }}
        >
          <Typography variant="caption" display="block" gutterBottom sx={{ opacity: 0.9 }}>
            Current Tool:
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
            {activeTool}
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default Toolbar;