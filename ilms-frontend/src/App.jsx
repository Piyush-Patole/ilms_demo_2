import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Avatar,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material';
import GlobalStyles from '@mui/material/GlobalStyles';
import MaterialList from './components/MaterialList';
import MaterialForm from './components/MaterialForm';
import MaterialCreate from './components/MaterialCreate';
import PackagingHierarchyEditor from './components/PackagingHierarchyEditor';
import Maintenance from './components/Maintenance';
import Login from './components/Login';
import Signup from './components/Signup';
import BrandLogo from './components/BrandLogo';
import Footer from './components/Footer';
import MenuIcon from '@mui/icons-material/Menu';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import Inventory2Icon from '@mui/icons-material/Inventory2';

function NavBar() {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const toggle = () => setOpen(v => !v);
  const [user, setUser] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('authUser') || 'null'); } catch { return null; }
  });
  React.useEffect(() => {
    const onStorage = () => {
      try { setUser(JSON.parse(localStorage.getItem('authUser') || 'null')); } catch { setUser(null); }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const [menuEl, setMenuEl] = React.useState(null);
  const openMenu = (e) => setMenuEl(e.currentTarget);
  const closeMenu = () => setMenuEl(null);
  const logout = () => {
    localStorage.removeItem('authUser');
    setUser(null);
    closeMenu();
    navigate('/login');
  };
  return (
    <AppBar position="sticky" sx={{ bgcolor: '#000', color: 'common.white' }}>
      <Toolbar sx={{ display: 'grid', gridTemplateColumns: '48px 1fr 48px', alignItems: 'center' }}>
        <IconButton color="inherit" onClick={toggle} aria-label="menu">
          <MenuIcon />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 1 }}>
          <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
            <BrandLogo height={32} showTitle srcs={[ '/tcs-logo-nav.png', '/tcs-logo-nav.svg', '/tcs-logo-nav.webp', '/tcs-logo-nav.jpg' ]} />
          </Box>
        </Box>

        <Box sx={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: 1 }}>
          {user && (
            <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>{user.name || user.email || 'User'}</Typography>
          )}
          <IconButton color="inherit" onClick={openMenu} size="small">
            <Avatar alt="User" sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
              {(user?.name?.[0] || 'I').toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu anchorEl={menuEl} open={Boolean(menuEl)} onClose={closeMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
            {!user && (
              <>
                <MenuItem onClick={() => { closeMenu(); navigate('/login'); }}>Login</MenuItem>
                <MenuItem onClick={() => { closeMenu(); navigate('/signup'); }}>Signup</MenuItem>
              </>
            )}
            {user && (
              <>
                <MenuItem disabled>{user.name || user.email || 'User'}</MenuItem>
                <MenuItem onClick={logout}>Logout</MenuItem>
              </>
            )}
          </Menu>
        </Box>
      </Toolbar>

      <Drawer anchor="left" open={open} onClose={toggle}>
        <Box sx={{ width: 260 }} role="presentation" onClick={toggle}>
          <List>
            <ListItemButton onClick={() => navigate('/materials/new')}>
              <ListItemIcon><AddCircleOutlineIcon /></ListItemIcon>
              <ListItemText primary="New Material" />
            </ListItemButton>
            <ListItemButton onClick={() => navigate('/packaging')}>
              <ListItemIcon><Inventory2Icon /></ListItemIcon>
              <ListItemText primary="Packaging Hierarchy" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* Mini icon rail when drawer is closed (icons only) */}
      {!open && (
        <Box sx={{
          position: 'fixed',
          top: '64px',
          left: 5,
          width: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5,
          py: 0.5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          boxShadow: 'none',
          zIndex: (theme) => theme.zIndex.appBar - 1,
          borderRadius: 0,
        }}>
          <IconButton size="small" color="inherit" onClick={() => navigate('/materials/new')} aria-label="New Material" sx={{ width: 32, height: 32 }}>
            <AddCircleOutlineIcon />
          </IconButton>
          <IconButton size="small" color="inherit" onClick={() => navigate('/packaging')} aria-label="Packaging Hierarchy" sx={{ width: 32, height: 32 }}>
            <Inventory2Icon />
          </IconButton>
        </Box>
      )}
    </AppBar>
  );
}

export default function App() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <GlobalStyles styles={{
        '.css-zylse7-MuiButtonBase-root-MuiIconButton-root': {
          position: 'relative',
          left: '-25px',
        },
        '.css-a86c11': {
          position: 'fixed',
          top: '55px',
          left: '-4px',
          width: '52px',
        },
      }} />
      <NavBar />
      <Container maxWidth="xl" sx={{ mt: 3, mb: 6, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Maintenance />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/materials/new" element={<MaterialCreate />} />
          <Route path="/materials/:code" element={<MaterialForm />} />
          <Route path="/materials" element={<MaterialList />} />
          <Route path="/packaging" element={<PackagingHierarchyEditor />} />
        </Routes>
      </Container>
      <Footer />
    </Box>
  );
}
