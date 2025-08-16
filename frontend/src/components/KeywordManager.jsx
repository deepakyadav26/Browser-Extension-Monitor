import React, { useEffect, useState } from 'react';
import { getKeywords, addKeyword } from '../api/keywords';
import { Box, Chip, TextField, Button, CircularProgress, Typography, Stack, useMediaQuery, useTheme } from '@mui/material';

export default function KeywordManager() {
  const theme = useTheme();
  const isLargeScreen = useMediaQuery(theme.breakpoints.up('md'));
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchKeywords = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getKeywords();
      setKeywords(data);
    } catch (err) {
      setError('Failed to fetch keywords');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchKeywords();
  }, []);

  const handleAdd = async () => {
    if (!newKeyword.trim()) return;
    setAdding(true);
    setError('');
    try {
      await addKeyword({ keyword: newKeyword.trim() });
      setNewKeyword('');
      fetchKeywords();
    } catch (err) {
      setError('Failed to add keyword');
    }
    setAdding(false);
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" gutterBottom>Manage Keywords</Typography>
      
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', md: 'flex-start' },
        gap: { xs: 3, md: 4 }
      }}>
        {/* Keywords Display Section */}
        <Box sx={{
          flex: { xs: 'none', md: '1' },
          minWidth: { xs: '100%', md: '60%' }
        }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Current Keywords ({keywords.length})
          </Typography>
          <Stack 
            direction="row" 
            spacing={1} 
            flexWrap="wrap" 
            sx={{ 
              minHeight: 40,
              p: 1,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'background.paper'
            }}
          >
            {loading ? (
              <CircularProgress size={20} />
            ) : keywords.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No keywords added yet
              </Typography>
            ) : (
              keywords.map(k => (
                <Chip 
                  key={k._id || k.keyword} 
                  label={k.keyword} 
                  color="primary" 
                  size="small"
                  sx={{ mb: 0.5 }}
                />
              ))
            )}
          </Stack>
        </Box>

        {/* Add Keyword Form Section */}
        <Box sx={{
          flex: { xs: 'none', md: '0 0 auto' },
          minWidth: { xs: '100%', md: '35%' }
        }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Add New Keyword
          </Typography>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'row', sm: 'row' },
            gap: 1,
            alignItems: 'flex-start'
          }}>
            <TextField
              label="Keyword"
              value={newKeyword}
              onChange={e => setNewKeyword(e.target.value)}
              size="small"
              fullWidth
              placeholder="Enter keyword..."
              sx={{ flex: 1 }}
            />
            <Button 
              variant="contained" 
              onClick={handleAdd} 
              disabled={adding || !newKeyword.trim()}
              sx={{ 
                minWidth: 'fit-content',
                px: 2
              }}
            >
              {adding ? 'Adding...' : 'Add'}
            </Button>
          </Box>
          {error && (
            <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
              {error}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
