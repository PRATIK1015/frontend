'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { Box, Typography, Avatar, IconButton, Card, CardContent, Button, Modal, CircularProgress, Divider, Toolbar } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Logout as LogoutIcon, Close as CloseIcon, Email as EmailIcon, Person as PersonIcon } from '@mui/icons-material';
import Link from 'next/link';

import { useAlert } from '@/lib/redux/slice/alertSlice';

interface Props {
  open: boolean;
  onDrawerOpen: () => void;
}

interface AppBarProps {
  open?: boolean;
}

const drawerWidth = 200;

const AppBar = styled('div')<AppBarProps>(({ theme, open }) => ({
  zIndex: 1200,
  background: '#ffffff',
  color: '#111827',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  borderBottom: '1px solid #e5e7eb',
  transition: 'width 0.3s, margin 0.3s',
  ...(open && { marginLeft: drawerWidth, width: `calc(100% - ${drawerWidth}px)` }),
}));

const StyledCard = styled(Card)({
  borderRadius: 16,
  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
  border: 'none',
  backgroundColor: '#ffffff',
  overflow: 'visible',
});

const ProfileAvatar = styled(Avatar)({
  width: 100,
  height: 100,
  fontSize: '2.5rem',
  fontWeight: 700,
  border: '4px solid #ffffff',
  boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
  backgroundColor: '#000000',
  color: '#ffffff',
  marginTop: -50,
});

const InfoCard = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  padding: 20,
  backgroundColor: '#f9fafb',
  borderRadius: 12,
  marginBottom: 16,
  '&:hover': {
    backgroundColor: '#f3f4f6',
  },
});

const ActionButton = styled(Button)({
  borderRadius: 10,
  padding: '14px 28px',
  fontWeight: 600,
  textTransform: 'none',
  fontSize: '1rem',
  '&:hover': {
    boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
  },
});

export default function PageHeader({ open, onDrawerOpen }: Props) {
  const router = useRouter();
  const { showAlertMessage } = useAlert();

  const [user, setUser] = useState<any>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const userData = jwtDecode(token);
        setUser(userData);
      } catch {
        handleLogout();
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfileModalOpen(false);
    showAlertMessage('Logged out successfully', 'success');
    router.push('/login');
  };

  const handleProfileClick = () => {
    setProfileModalOpen(true);
  };

  const handleCloseModal = () => {
    setProfileModalOpen(false);
  };

  return (
    <>
      <AppBar open={open}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 3 }}>
          <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Task Manager</Typography>
          </Link>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={handleProfileClick}>
              <Avatar sx={{ bgcolor: '#e3f2fd', color: '#000',fontWeight:600 }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Modal open={profileModalOpen} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 420 },
            maxWidth: 500,
            outline: 'none',
          }}
        >
          <StyledCard>
            <IconButton
              onClick={handleCloseModal}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                backgroundColor: '#fff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                '&:hover': {
                  backgroundColor: '#f3f4f6',
                },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>

            <Box
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #667eea 100%)',
                height: 120,
                borderRadius: '16px 16px 0 0',
              }}
            />

            <Box sx={{ textAlign: 'center', px: 4, pb: 2 }}>
              <ProfileAvatar>{user?.name?.[0]?.toUpperCase() || 'U'}</ProfileAvatar>
              <Typography variant="h5" sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}>
                {user?.name || 'User'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#6b7280' }}>
                Welcome back!
              </Typography>
            </Box>

            <CardContent sx={{ px: 4, pb: 4 }}>
              <InfoCard>
                <Box
                  sx={{
                    backgroundColor: '#dbeafe',
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <EmailIcon sx={{ color: '#2563eb', fontSize: 24 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 600 }}>
                    Email Address
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {user?.email || 'user@example.com'}
                  </Typography>
                </Box>
              </InfoCard>

              <InfoCard>
                <Box
                  sx={{
                    backgroundColor: '#dbeafe',
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PersonIcon sx={{ color: '#2563eb', fontSize: 24 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 600 }}>
                    Full Name
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {user?.name || 'User'}
                  </Typography>
                </Box>
              </InfoCard>

              <Divider sx={{ my: 3 }} />

              {/* Logout Button */}
              <ActionButton
                fullWidth
                variant="contained"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{
                  backgroundColor: '#dc2626',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: '#b91c1c',
                  },
                }}
              >
                Logout
              </ActionButton>
            </CardContent>
          </StyledCard>
        </Box>
      </Modal>
    </>
  );
}