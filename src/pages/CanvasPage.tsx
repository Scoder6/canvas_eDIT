import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadCanvas } from '../services/canvasService';
import CanvasEditor from '../components/CanvasEditor/CanvasEditor';
import type { CanvasData, CanvasEditorRef } from '../types/canvasTypes'; // Import from types
import { Box, Typography, CircularProgress, Button, Snackbar, Alert, AppBar, Toolbar, IconButton } from '@mui/material';
import { ArrowLeft as ArrowLeftIcon, Save as SaveIcon } from 'lucide-react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CanvasPage: React.FC = () => {
  const { canvasId } = useParams<{ canvasId: string }>();
  const navigate = useNavigate();
  const canvasEditorRef = useRef<CanvasEditorRef>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [canvasData, setCanvasData] = useState<Partial<CanvasData>>({
    objects: [],
    background: '#ffffff',
    width: 1200,
    height: 800
  });
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadCanvasData = useCallback(async () => {
    if (!canvasId) {
      setError('No canvas ID provided');
      setLoading(false);
      return;
    }
  
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Loading canvas:', canvasId);
      
      const data = await loadCanvas(canvasId);
      console.log('📦 Loaded canvas data:', data);
      
      if (data) {
        setCanvasData({
          objects: data.objects || [],
          background: data.background || '#ffffff',
          width: data.width || 1200,
          height: data.height || 800,
        });
        console.log('✅ Canvas data set successfully');
      } else {
        console.log('📝 No existing canvas, starting with empty canvas');
        setCanvasData({
          objects: [],
          background: '#ffffff',
          width: 1200,
          height: 800
        });
      }
    } catch (err) {
      console.error('❌ Error loading canvas:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load canvas';
      setError(errorMessage);
      
      // Start with empty canvas even if loading fails
      setCanvasData({
        objects: [],
        background: '#ffffff',
        width: 1200,
        height: 800
      });
    } finally {
      setLoading(false);
    }
  }, [canvasId]);

  const handleSaveCanvas = async () => {
    if (!canvasId) return;
    
    try {
      setIsSaving(true);
      toast.info('Saving canvas...');
      
      // Small delay to ensure UI updates
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Trigger save through the canvas editor ref
      if (canvasEditorRef.current) {
        await canvasEditorRef.current.saveCanvas();
        toast.success('Canvas saved successfully!');
      }
    } catch (error) {
      console.error('Error saving canvas:', error);
      toast.error('Failed to save canvas. Auto-save is active.');
    } finally {
      setIsSaving(false);
    }
  };

  // In the CanvasEditor component, pass the ref
  canvasData && canvasId && (
    <CanvasEditor 
      ref={canvasEditorRef}
      canvasId={canvasId} 
      initialData={{
        objects: canvasData.objects || [],
        background: canvasData.background || '#ffffff',
        width: canvasData.width || 1200,
        height: canvasData.height || 800
      }} 
    />
  )

  useEffect(() => {
    loadCanvasData();
  }, [loadCanvasData]);

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        flexDirection="column"
        gap={4}
        bgcolor="background.default"
      >
        <Box textAlign="center" p={4} bgcolor="background.paper" borderRadius={2} boxShadow={1}>
          <CircularProgress size={60} thickness={4} sx={{ mb: 3, color: 'primary.main' }} />
          <Typography variant="h6" color="text.primary" gutterBottom>
            Loading your canvas...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Preparing your workspace...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        flexDirection="column"
        gap={4}
        p={3}
        bgcolor="background.default"
      >
        <Box textAlign="center" p={4} bgcolor="background.paper" borderRadius={2} boxShadow={1} maxWidth="md">
          <Typography variant="h5" color="error" gutterBottom>
            Oops! Something went wrong
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            {error}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<ArrowLeftIcon size={20} />}
            onClick={() => navigate('/')}
            sx={{ mt: 2 }}
          >
            Back to Home
          </Button>
        </Box>
      </Box>
    );
  }

  const handleBack = () => {
    navigate('/');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f5f5f7' }}>
      <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={handleBack}
            sx={{ mr: 2, color: 'text.primary' }}
          >
            <ArrowLeftIcon size={24} />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Canvas Editor
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon size={18} />}
            onClick={handleSaveCanvas}
            disabled={isSaving}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              borderRadius: '8px',
              px: 3,
              py: 1,
              boxShadow: '0 2px 4px rgba(79, 70, 229, 0.2)',
              '&:hover': {
                boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.3), 0 2px 4px -1px rgba(79, 70, 229, 0.1)',
              },
            }}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </Toolbar>
      </AppBar>
      
      <Box sx={{ flexGrow: 1, overflow: 'hidden', p: 2 }}>
        <Box
          sx={{
            width: '100%',
            height: '100%',
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {canvasData && canvasId && (
            <CanvasEditor 
              ref={canvasEditorRef} // Make sure this is here
              canvasId={canvasId} 
              initialData={{
                objects: canvasData.objects || [],
                background: canvasData.background || '#ffffff',
                width: canvasData.width || 1200,
                height: canvasData.height || 800
              }} 
            />
          )}
        </Box>
      </Box>
      
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CanvasPage;