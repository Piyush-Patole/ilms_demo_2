import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, TextField, Button, Link, Grid, InputAdornment, IconButton } from '@mui/material';
import BrandLogo from './BrandLogo';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function Login() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const onChange = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    const name = form.email ? form.email.split('@')[0] : 'User';
    try { localStorage.setItem('authUser', JSON.stringify({ name, email: form.email })); } catch {}
    navigate('/');
  };

  return (
    <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Paper elevation={0} variant="outlined" sx={{ p: 3, width: '100%', maxWidth: 560 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <BrandLogo height={36} showTitle />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Login</Typography>
        <Box component="form" onSubmit={onSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField label="Email" fullWidth size="small" type="email" value={form.email} onChange={onChange('email')} />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Password"
                fullWidth
                size="small"
                type={show ? 'text' : 'password'}
                value={form.password}
                onChange={onChange('password')}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={()=> setShow(s=> !s)}>
                        {show ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" type="submit" fullWidth>Log In</Button>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Don’t have an account? <Link component={RouterLink} to="/signup">Create one</Link>
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}
