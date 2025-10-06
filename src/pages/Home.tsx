import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createNewCanvas } from '../services/canvasService';
import { Button, Box, Typography, Container, Paper, CircularProgress } from '@mui/material';
import { toast } from 'react-toastify';
import { PlusCircle, Palette, Square, Type, Github, Mail } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';

const Home = () => {
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  const handleCreateNewCanvas = async () => {
    setIsCreating(true);
    try {
      console.log('Creating new canvas...');
      const canvasId = await createNewCanvas();
      console.log('Canvas created with ID:', canvasId);
      toast.success('Canvas created successfully!');
      navigate(`/canvas/${canvasId}`);
    } catch (error) {
      console.error('Failed to create new canvas:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create canvas';
      console.error('Error details:', error);
      toast.error(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  const features = [
    {
      icon: <Palette size={28} />,
      title: "Visual Design",
      description: "Professional design tools for creating stunning visuals",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      icon: <Square size={28} />,
      title: "Shapes & Objects",
      description: "Precise shape controls and object manipulation",
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      icon: <Type size={28} />,
      title: "Typography",
      description: "Advanced text editing with professional fonts",
      color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated background elements */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: { xs: 100, md: 200 },
        height: { xs: 100, md: 200 },
        background: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'float 6s ease-in-out infinite',
      }} />
      <Box sx={{
        position: 'absolute',
        bottom: '15%',
        right: '10%',
        width: { xs: 80, md: 150 },
        height: { xs: 80, md: 150 },
        background: 'radial-gradient(circle, rgba(118, 75, 162, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'float 8s ease-in-out infinite 2s',
      }} />

      <Box sx={{ position: 'relative', zIndex: 2 }}>
{/* Header */}
<Box sx={{ 
  py: { xs: 2, md: 3 },
  backgroundColor: 'white',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
}}>
  <Container maxWidth="lg">
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between' 
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{
          width: { xs: 32, md: 40 },
          height: { xs: 32, md: 40 },
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="white" style={{ width: 16, height: 16 }}>
            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </Box>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 'bold',
            color: '#2d3748',
            fontSize: { xs: '1.25rem', md: '1.5rem' }
          }}
        >
          Canvas_eDIT
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          component="a"
          href="mailto:matulchaubey669@gmail.com"
          startIcon={<Mail size={20} />}
          sx={{
            color: '#718096',
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              color: '#4f46e5',
              backgroundColor: 'transparent'
            }
          }}
        >
          Contact
        </Button>
        <Button
          component="a"
          href="https://github.com/Scoder6/canvas_eDIT"
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<Github size={20} />}
          sx={{
            color: '#718096',
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              color: '#4f46e5',
              backgroundColor: 'transparent'
            }
          }}
        >
          GitHub
        </Button>
      </Box>
    </Box>
  </Container>
</Box>

        {/* Hero Section */}
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 12 }, px: { xs: 2, sm: 3 } }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h1"
              sx={{ 
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem' },
                fontWeight: 'bold',
                mb: 3,
                color: '#2d3748',
                lineHeight: 1.2
              }}
            >
              Create Professional
              <Box component="span" sx={{ 
                display: 'block',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
              }}>
                Canvas Designs
              </Box>
            </Typography>
            
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 6, 
                maxWidth: '600px', 
                mx: 'auto',
                color: '#718096',
                fontWeight: 400,
                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                px: { xs: 2, sm: 0 }
              }}
            >
              Enterprise-grade canvas editor with professional tools for designers and developers. 
              Create, collaborate, and deliver exceptional visual experiences.
            </Typography>

{/* Pen Scribble Disclaimer */}
<Box sx={{ 
  mb: 6, 
  maxWidth: '600px', 
  mx: 'auto',
  px: { xs: 2, sm: 0 }
}}>
  <Typography 
    variant="body2" 
    sx={{ 
      color: '#a0aec0',
      fontStyle: 'italic',
      fontSize: { xs: '0.875rem', sm: '0.9rem' },
      textAlign: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.7)',
      padding: 2,
      borderRadius: 2,
      border: '1px solid rgba(226, 232, 240, 0.8)'
    }}
  >
    🎨 <strong>Note:</strong> Pen scribbles work within your session but don't persist across devices 
    due to technical limitations of firestore. All other tools (shapes, text, lines) save perfectly! ✨
  </Typography>
</Box>

            <Button
              variant="contained"
              size="large"
              onClick={handleCreateNewCanvas}
              disabled={isCreating}
              startIcon={isCreating ? <CircularProgress size={20} color="inherit" /> : <PlusCircle size={24} />}
              sx={{
                py: { xs: 1.5, md: 2 },
                px: { xs: 4, md: 5 },
                fontSize: { xs: '1rem', md: '1.1rem' },
                fontWeight: '600',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)'
                },
                textTransform: 'none',
                borderRadius: 2,
                boxShadow: '0 4px 14px rgba(102, 126, 234, 0.2)',
                transition: 'all 0.3s ease',
                minWidth: { xs: '200px', md: '240px' },
                color: 'white'
              }}
            >
              {isCreating ? 'Creating Canvas...' : 'Start Creating'}
            </Button>
          </Box>
        </Container>

        {/* Features Grid - Using Flexbox instead of Grid */}
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 }, pb: { xs: 8, md: 12 }, px: { xs: 2, sm: 3 } }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' },
            gap: 3,
            justifyContent: 'center',
            alignItems: 'stretch'
          }}>
            {features.map((feature, index) => (
              <Paper
                key={index}
                sx={{
                  flex: 1,
                  minWidth: { xs: '100%', md: '300px' },
                  maxWidth: { xs: '100%', md: '400px' },
                  p: { xs: 3, md: 4 },
                  height: '100%',
                  background: 'white',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  border: '1px solid',
                  borderColor: 'grey.100',
                  '&:hover': {
                    transform: { xs: 'none', md: 'translateY(-4px)' },
                    boxShadow: { xs: '0 4px 12px rgba(0,0,0,0.1)', md: '0 12px 28px rgba(0,0,0,0.1)' }
                  }
                }}
              >
                <Box sx={{ 
                  width: { xs: 50, md: 60 }, 
                  height: { xs: 50, md: 60 }, 
                  background: feature.color,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3,
                }}>
                  <Box sx={{ color: 'white' }}>
                    {feature.icon}
                  </Box>
                </Box>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: '600', 
                    mb: 2,
                    color: '#2d3748',
                    fontSize: { xs: '1.25rem', md: '1.5rem' }
                  }}
                >
                  {feature.title}
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: '#718096',
                    lineHeight: 1.6,
                    fontSize: { xs: '0.9rem', md: '1rem' }
                  }}
                >
                  {feature.description}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Container>

        {/* Footer */}
        <Box sx={{ 
          py: 4,
          backgroundColor: 'white',
          borderTop: '1px solid',
          borderColor: 'grey.100'
        }}>
          <Container maxWidth="lg">
            <Typography 
              variant="body2" 
              align="center" 
              sx={{ 
                color: '#718096',
                fontSize: { xs: '0.875rem', md: '0.9rem' }
              }}
            >
              © {new Date().getFullYear()} Canvas_eDIT. Professional design tools for modern teams developed by Saptash.
            </Typography>
          </Container>
        </Box>
      </Box>

      {/* Floating animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </Box>
  );
};

export default Home;