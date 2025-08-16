import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Chip, Box, Link, Avatar, Stack
} from '@mui/material';

export default function ExtensionDetailModal({ open, onClose, extension }) {
  if (!extension) return null;
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {extension.iconUrl && <Avatar src={extension.iconUrl} sx={{ mr: 2, display: 'inline-block', verticalAlign: 'middle' }} />}
        {extension.name}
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
          <b>Flagged:</b> {extension.flagged ? 'Yes' : 'No'}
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
            <Link href={extension.storeUrl} target="_blank" rel="noopener">View in Store</Link>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">Close</Button>
      </DialogActions>
    </Dialog>
  );
}
