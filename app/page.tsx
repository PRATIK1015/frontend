'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography, CircularProgress, Paper, Button, Container } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { loadProfile, resetProfile } from '@/lib/redux/slice/profileSlice';
import dashboardService, { DashboardData } from '@/client-lib/service/dashboard-service';
import CreateProjectModal from '@/components/global/createProjectModal';
import FolderIcon from '@mui/icons-material/Folder';
import AddIcon from '@mui/icons-material/Add';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const DashboardPage = () => {
  const [authChecked, setAuthChecked] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const router = useRouter();
  const dispatch = useAppDispatch();

  const { data: profile, loading: profileLoading } = useAppSelector(state => state.profile);

  useEffect(() => {
    verifyTokenAndLoadProfile();
  }, [router, dispatch]);

  const verifyTokenAndLoadProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    try {
      await dispatch(loadProfile()).unwrap();
      await fetchDashboardData();
    } catch (err) {
      localStorage.removeItem('token');
      dispatch(resetProfile());
      router.replace('/login');
      return;
    } finally {
      setAuthChecked(true);
      setLoadingDashboard(false);
    }
  };

  const refreshDashboard = async () => {
    await fetchDashboardData();
  };

  const fetchDashboardData = async () => {
    try {
      const data = await dashboardService.getDashboardData();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  };

  if (!authChecked || profileLoading || loadingDashboard) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
          flexDirection: 'column',
        }}
      >
        <CircularProgress size={30} sx={{ mb: 2 }} />
        <Typography>Loading Dashboard...</Typography>
      </Box>
    );
  }

  const totalCompletedTasks = dashboardData?.projects.reduce(
    (sum, project) => sum + (project.completed || 0),
    0
  );

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f7fa', py: 4 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight="600">
            Welcome, {profile?.name || profile?.email}
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={() => setModalOpen(true)}
            sx={{ textTransform: 'none', px: 3 }}
          >
            Create Project
          </Button>
        </Box>

        {dashboardData && (
          <Box sx={{ display: 'flex', gap: 3, mb: 4 }}>
            <Paper sx={{ 
              p: 3, 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2,
              borderRadius: 2 
            }}>
              <Box sx={{ 
                backgroundColor: '#e3f2fd', 
                borderRadius: '50%', 
                p: 2,
                display: 'flex'
              }}>
                <PeopleIcon sx={{ color: '#1976d2', fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Total Users</Typography>
                <Typography variant="h4" fontWeight="600">{dashboardData.users}</Typography>
              </Box>
            </Paper>

            <Paper sx={{ 
              p: 3, 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2,
              borderRadius: 2 
            }}>
              <Box sx={{ 
                backgroundColor: '#e8f5e9', 
                borderRadius: '50%', 
                p: 2,
                display: 'flex'
              }}>
                <CheckCircleIcon sx={{ color: '#2e7d32', fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Completed Tasks</Typography>
                <Typography variant="h4" fontWeight="600">{totalCompletedTasks}</Typography>
              </Box>
            </Paper>
          </Box>
        )}

        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight="600">
            Your Projects
          </Typography>
        </Box>

        <Box
          sx={{
            maxHeight: '500px',
            overflowY: 'auto',
            pr: 1
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: 3,
            }}
          >
            {dashboardData?.projects.map(project => (
              <Paper
                key={project.id}
                onClick={() => router.push(`/projects/${project.id}`)}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  cursor: 'pointer',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <FolderIcon sx={{ color: '#1976d2', fontSize: 28, mr: 1 }} />
                  <Typography variant="h6" fontWeight="600" noWrap>
                    {project.name}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Total Tasks:</Typography>
                    <Typography variant="body2" fontWeight="600">{project.totalTask}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Todo:</Typography>
                    <Typography variant="body2" fontWeight="600" color="#f57c00">{project.todo}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">In Progress:</Typography>
                    <Typography variant="body2" fontWeight="600" color="#1976d2">{project.inProcess}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Completed:</Typography>
                    <Typography variant="body2" fontWeight="600" color="#2e7d32">{project.completed}</Typography>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>
      </Container>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onProjectCreated={refreshDashboard}
      />
    </Box>
  );
};

export default DashboardPage;