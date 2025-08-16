import React, { useState } from 'react';
import { CssBaseline, Container, AppBar, Toolbar, Typography, Button, Box, IconButton, Drawer, List, ListItem, ListItemButton, ListItemText, useMediaQuery, useTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import FlaggedExtensions from './pages/FlaggedExtensions';
import KeywordManager from './components/KeywordManager';
import './index.css';

const navLinks = [
  { label: 'Dashboard', path: '/' },
  { label: 'Flagged Extensions', path: '/flagged' }
];

function AppContent() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  return (
    <>
      <AppBar 
        position="fixed" 
        sx={{ 
          width: '100vw', 
          maxWidth: '100%',
          top: 0,
          backgroundColor: '#A8F1FF',
          color: '#1e293b',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderBottom: '1px solid #e2e8f0'
        }}
      >
        <Toolbar sx={{ 
          flexWrap: 'wrap', 
          width: '100%',
          px: { xs: 1, sm: 2, md: 3 },
          py: { xs: 1, sm: 1.5 },
          minHeight: { xs: '56px', sm: '64px' }
        }}>
          <Typography 
            variant={isMobile ? "h6" : "h5"} 
            sx={{ 
              flexGrow: 1,
              fontWeight: 'bold',
              fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
              color: '#1e293b'
            }}
          >
            Extension Monitor
          </Typography>
          {isMobile ? (
            <IconButton 
              color="inherit" 
              edge="end" 
              onClick={handleDrawerToggle} 
              aria-label="menu"
              sx={{ p: { xs: 1, sm: 1.5 } }}
            >
              <MenuIcon sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }} />
            </IconButton>
          ) : (
            <Box sx={{ 
              display: 'flex', 
              gap: { xs: 0.5, sm: 1, md: 1.5 },
              flexWrap: { xs: 'wrap', sm: 'nowrap' }
            }}>
              {navLinks.map(link => (
                <Button
                  key={link.path}
                  color={location.pathname === link.path ? 'primary' : 'inherit'}
                  component={Link}
                  to={link.path}
                  sx={{
                    px: { xs: 1.5, sm: 2, md: 2.5 },
                    py: { xs: 0.75, sm: 1 },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: location.pathname === link.path ? 'bold' : 'medium',
                    borderRadius: 2,
                    color: location.pathname === link.path ? '#3b82f6' : '#64748b',
                    '&:hover': {
                      backgroundColor: 'rgba(59,130,246,0.1)',
                      transform: 'translateY(-1px)',
                      transition: 'all 0.2s ease-in-out'
                    }
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>
          )}
        </Toolbar>
      </AppBar>
      
      {/* Add top margin to account for fixed AppBar */}
      <Box sx={{ 
        height: { xs: '56px', sm: '64px' },
        width: '100%'
      }} />
      
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleDrawerClose}
        ModalProps={{ keepMounted: true }}
        sx={{ 
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            width: { xs: '80vw', sm: 280 },
            maxWidth: 320
          }
        }}
      >
        <Box sx={{ 
          width: '100%', 
          height: '100%',
          p: { xs: 2, sm: 3 }
        }} role="presentation" onClick={handleDrawerClose}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            mb: 3
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Menu
            </Typography>
            <IconButton onClick={handleDrawerClose} size="small">
              <Typography variant="h4" sx={{ color: 'text.secondary' }}>&times;</Typography>
            </IconButton>
          </Box>
          <List sx={{ pt: 0 }}>
            {navLinks.map(link => (
              <ListItem key={link.path} disablePadding sx={{ mb: 1 }}>
                <ListItemButton 
                  component={Link} 
                  to={link.path} 
                  selected={location.pathname === link.path}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': {
                      backgroundColor: 'primary.main',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'primary.dark'
                      }
                    },
                    '&:hover': {
                      backgroundColor: 'action.hover'
                    }
                  }}
                >
                  <ListItemText 
                    primary={link.label} 
                    sx={{ 
                      fontWeight: location.pathname === link.path ? 'bold' : 'medium'
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      
      <Container 
        maxWidth="xl" 
        sx={{ 
          mt: { xs: 2, sm: 3, md: 4 }, 
          mb: { xs: 2, sm: 3, md: 4 },
          px: { xs: 1, sm: 2, md: 3 }
        }}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/flagged" element={<FlaggedExtensions />} />
        </Routes>
        <Box sx={{ 
          mt: { xs: 3, sm: 4, md: 5 },
          mb: { xs: 2, sm: 3 }
        }}>
          <KeywordManager />
        </Box>
      </Container>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CssBaseline />
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
