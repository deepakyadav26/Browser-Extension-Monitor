import React, { useEffect, useState } from 'react';
import { getExtensions } from '../api/extensions';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Select, MenuItem, InputLabel, FormControl, CircularProgress, Typography, Box
} from '@mui/material';
import ExtensionDetailModal from '../components/ExtensionDetailModal';

const browserOptions = [
  { value: '', label: 'All' },
  { value: 'chrome', label: 'Chrome' },
  { value: 'firefox', label: 'Firefox' }
];

export default function FlaggedExtensions() {
  const [extensions, setExtensions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [browser, setBrowser] = useState('');
  const [selectedExtension, setSelectedExtension] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { flagged: true };
      if (search) params.q = search;
      if (browser) params.browser = browser;
      const res = await getExtensions(params);
      setExtensions(res.extensions || []);
    } catch (err) {
      setError('Failed to fetch extensions');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [search, browser]);

  const handleRowClick = (ext) => {
    setSelectedExtension(ext);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedExtension(null);
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>Flagged Extensions</Typography>
      <Box display="flex" gap={2} mb={2}>
        <TextField
          label="Search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          variant="outlined"
          size="small"
        />
        <FormControl size="small" variant="outlined">
          <InputLabel>Browser</InputLabel>
          <Select
            value={browser}
            onChange={e => setBrowser(e.target.value)}
            label="Browser"
          >
            {browserOptions.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      {loading ? (
        <CircularProgress />
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Browser</TableCell>
                <TableCell>Developer</TableCell>
                <TableCell>Risk Score</TableCell>
                <TableCell>Date Added</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {extensions.map(ext => (
                <TableRow key={ext._id} style={{ background: '#ffeaea' }} onClick={() => handleRowClick(ext)} hover sx={{ cursor: 'pointer' }}>
                  <TableCell>{ext.name}</TableCell>
                  <TableCell>{ext.browser}</TableCell>
                  <TableCell>{ext.developer}</TableCell>
                  <TableCell>{ext.riskScore}</TableCell>
                  <TableCell>{ext.dateAdded ? new Date(ext.dateAdded).toLocaleDateString() : ''}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <ExtensionDetailModal open={modalOpen} onClose={handleModalClose} extension={selectedExtension} />
    </Box>
  );
}
