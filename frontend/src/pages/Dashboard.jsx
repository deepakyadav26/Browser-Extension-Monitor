import React, { useEffect, useState } from 'react';
import { getExtensions } from '../api/extensions';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Select, MenuItem, InputLabel, FormControl, CircularProgress, Typography, Box, TableSortLabel, TablePagination, Chip, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, Avatar, Grid
} from '@mui/material';

const browserOptions = [
  { value: '', label: 'All' },
  { value: 'chrome', label: 'Chrome' },
  { value: 'firefox', label: 'Firefox' }
];

const columns = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'browser', label: 'Browser', sortable: false },
  { id: 'developer', label: 'Developer', sortable: false },
  { id: 'riskScore', label: 'Risk Score', sortable: true },
  { id: 'riskLevel', label: 'Risk Level', sortable: false },
  { id: 'flagged', label: 'Flagged', sortable: false },
  { id: 'dateAdded', label: 'Date Added', sortable: true }
];

function ExtensionDetailModal({ open, onClose, extension }) {
  if (!extension) return null;
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" gap={2}>
          {extension.iconUrl && <Avatar src={extension.iconUrl} />}
          {extension.name}
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle1" gutterBottom>
          <b>Browser:</b> {extension.browser}
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <b>Developer:</b> {extension.developer}
        </Typography>
        <Typography variant="body1" gutterBottom>
          <b>Description:</b> {extension.description}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Permissions:</b> {extension.permissions && extension.permissions.length > 0 ? (
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {extension.permissions.map((p, i) => <Chip key={i} label={p} size="small" />)}
            </Stack>
          ) : 'None'}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Ratings:</b> {extension.ratings && extension.ratings.average ? `${extension.ratings.average} (${extension.ratings.count} reviews)` : 'N/A'}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Risk Score:</b> {extension.riskScore}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Risk Level:</b> {extension.riskLevel ? (
            <Chip label={extension.riskLevel.toUpperCase()} size="small" color={extension.riskLevel === 'high' ? 'error' : extension.riskLevel === 'medium' ? 'warning' : 'success'} />
          ) : 'N/A'}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Flagged:</b> {extension.flagged ? <Chip label="Yes" color="error" size="small" /> : <Chip label="No" color="success" size="small" />}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Date Added:</b> {extension.dateAdded ? new Date(extension.dateAdded).toLocaleString() : ''}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Installs:</b> {extension.installs || 'N/A'}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <b>Keywords:</b> {extension.keywords && extension.keywords.length > 0 ? (
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {extension.keywords.map((k, i) => <Chip key={i} label={k} size="small" color="primary" />)}
            </Stack>
          ) : 'None'}
        </Typography>
        {extension.storeUrl && (
          <Box mt={2}>
            <Button href={extension.storeUrl} target="_blank" rel="noopener" variant="outlined">View in Store</Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function Dashboard() {
  const [extensions, setExtensions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [browser, setBrowser] = useState('');
  const [selectedExtension, setSelectedExtension] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('dateAdded');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        sortBy,
        sortOrder
      };
      if (search) params.q = search;
      if (browser) params.browser = browser;
      const res = await getExtensions(params);
      setExtensions(res.extensions || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError('Failed to fetch extensions');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [search, browser, page, rowsPerPage, sortBy, sortOrder]);

  const handleRowClick = (ext) => {
    setSelectedExtension(ext);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedExtension(null);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (columnId) => {
    if (sortBy === columnId) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(columnId);
      setSortOrder('asc');
    }
  };

  return (
    <Box display="flex" justifyItems={'center'} alignItems="center" justifyContent="center" minHeight="10vh" sx={{ background: '#f7f7fa' }}>
      <Box sx={{ width: '100%', maxWidth: 800, p: { xs: 1, sm: 2 }, boxShadow: 3, borderRadius: 3, background: '#fff' }}>
        <Grid container spacing={1}>
          <Grid item xs={12}>
            <Typography variant="h4" align="center" gutterBottom>Extension Dashboard</Typography>
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={1} mb={1}>
              <TextField
                label="Search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                variant="outlined"
                size="small"
                fullWidth
              />
              <FormControl size="small" variant="outlined" sx={{ minWidth: 120 }}>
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
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {columns.map(col => (
                      <TableCell key={col.id}>
                        {col.sortable ? (
                          <TableSortLabel
                            active={sortBy === col.id}
                            direction={sortBy === col.id ? sortOrder : 'asc'}
                            onClick={() => handleSort(col.id)}
                          >
                            {col.label}
                          </TableSortLabel>
                        ) : col.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} align="center">
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} align="center">
                        <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError('')} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                          <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
                            {error}
                          </Alert>
                        </Snackbar>
                      </TableCell>
                    </TableRow>
                  ) : extensions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} align="center">
                        <Typography variant="body2" color="text.secondary">No extensions found.</Typography>
                      </TableCell>
                    </TableRow>
                  ) : extensions.map(ext => (
                    <TableRow
                      key={ext._id}
                      hover
                      sx={{ cursor: 'pointer', background: ext.flagged ? '#ffeaea' : undefined, transition: 'background 0.2s' }}
                      onClick={() => handleRowClick(ext)}
                    >
                      <TableCell>{ext.name}</TableCell>
                      <TableCell>{ext.browser}</TableCell>
                      <TableCell>{ext.developer}</TableCell>
                      <TableCell>{ext.riskScore}</TableCell>
                      <TableCell>
                        {ext.riskLevel ? (
                          <Chip label={String(ext.riskLevel).toUpperCase()} size="small" color={ext.riskLevel === 'high' ? 'error' : ext.riskLevel === 'medium' ? 'warning' : 'success'} />
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {ext.flagged ? <Chip label="Flagged" color="error" size="small" /> : <Chip label="OK" color="success" size="small" />}
                      </TableCell>
                      <TableCell>{ext.dateAdded ? new Date(ext.dateAdded).toLocaleDateString() : ''}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 20, 50]}
            />
          </Grid>
        </Grid>
        <ExtensionDetailModal open={modalOpen} onClose={handleModalClose} extension={selectedExtension} />
      </Box>
    </Box>
  );
}
