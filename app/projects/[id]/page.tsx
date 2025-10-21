'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    CircularProgress,
    Paper,
    Button,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    IconButton,
    Container,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogContentText,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
    fetchTasksByProject,
    resetProjectTasks,
} from '@/lib/redux/slice/projectSlice';
import taskService from '@/client-lib/service/task-service';
import CreateTaskModal from '@/components/global/createTaskModal';
import { useAlert } from '@/lib/redux/slice/alertSlice';
import { Edit as EditIcon, CalendarToday as CalendarTodayIcon } from '@mui/icons-material';
import AssignmentIcon from '@mui/icons-material/Assignment';

const ProjectDetailPage = () => {
    const router = useRouter();
    const params = useParams();
    const projectId = params.id;
    const { showAlertMessage } = useAlert();
    const [editingTask, setEditingTask] = useState<any>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    const dispatch = useAppDispatch();
    const { tasks, loading, error } = useAppSelector((state) => state.projectTasks);

    const [modalOpen, setModalOpen] = useState(false);
    const tasksArray = Array.isArray(tasks) ? tasks : (tasks as any)?.tasks || [];

    useEffect(() => {
        if (!projectId) {
            router.replace('/');
            return;
        }

        const fetchData = async () => {
            try {
                const resultAction = await dispatch(fetchTasksByProject(projectId as string));
                if (fetchTasksByProject.rejected.match(resultAction)) {
                    router.replace('/');
                }
            } catch (err) {
                router.replace('/');
            }
        };

        fetchData();

        return () => {
            dispatch(resetProjectTasks());
        };
    }, [projectId, dispatch, router]);

    const fetchTasks = async () => {
        try {
            await dispatch(fetchTasksByProject(projectId as string)).unwrap();
        } catch (err: any) {
            showAlertMessage(err.message || 'Failed to fetch tasks', 'error');
        }
    };

    const handleStatusChange = async (taskId: string, newStatus: string) => {
        try {
            await taskService.updateTask(taskId, { status: newStatus });
            await fetchTasks();
        } catch (err: any) {
            showAlertMessage('Failed to update task status', 'error');
        }
    };

    const handleEditTask = (task: any) => {
        setEditingTask(task);
        setModalOpen(true);
    };

    const handleDeleteClick = (task: any) => {
        setTaskToDelete(task);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!taskToDelete) return;

        setDeleting(true);
        try {
            await taskService.deleteTask(taskToDelete.id);
            showAlertMessage('Task deleted successfully', 'success');
            await fetchTasks();
            setDeleteDialogOpen(false);
            setTaskToDelete(null);
        } catch (err: any) {
            showAlertMessage(err.message || 'Failed to delete task', 'error');
        } finally {
            setDeleting(false);
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setTaskToDelete(null);
    };

    const handleTaskSubmit = async (
        taskData: { title: string; description?: string; dueDate?: string; status?: string },
        taskId?: string
    ) => {
        if (taskId) {
            await taskService.updateTask(taskId, taskData);
        } else {
            await taskService.addTask({
                projectId: projectId as string,
                ...taskData,
            });
        }
        
        await fetchTasks();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Todo':
                return '#f57c00';
            case 'InProgress':
                return '#1976d2';
            case 'Completed':
                return '#2e7d32';
            default:
                return '#757575';
        }
    };

    if (loading) {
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
                <CircularProgress />
                <Typography sx={{ ml: 2, mt: 2 }}>Loading tasks...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 4 }}>
                <Typography color="error">Error: {error}</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh-64px', backgroundColor: '#f5f7fa', py: 4 }}>
            <Container maxWidth="lg">
                <Box sx={{ mb: 4 }}>
                    <Button
                        startIcon={<ArrowBackIcon />}
                        onClick={() => router.push('/')}
                        sx={{ mb: 2, textTransform: 'none' }}
                    >
                        Back to Dashboard
                    </Button>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h4" fontWeight="600">
                                {(tasks as any)?.project?.name} Tasks
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => {
                                setEditingTask(null);
                                setModalOpen(true);
                            }}
                            sx={{ textTransform: 'none', px: 3 }}
                        >
                            Create Task
                        </Button>
                    </Box>
                </Box>

                {tasksArray.length === 0 ? (
                    <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 2 }}>
                        <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary">
                            No tasks found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Create your first task to get started
                        </Typography>
                    </Paper>
                ) : (
                    <Box
                        sx={{
                            maxHeight: '600px',
                            overflowY: 'auto',
                            pr: 1,
                        }}
                    >
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                gap: 3,
                            }}
                        >
                            {tasksArray.map((task: any) => {
                                let dueDateStr = '';
                                if (task.dueDate) {
                                    const date = new Date(task.dueDate);
                                    dueDateStr = date.toLocaleDateString();
                                }

                                return (
                                    <Paper
                                        key={task.id}
                                        sx={{
                                            p: 3,
                                            borderRadius: 2
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                            <Typography variant="h6" fontWeight="600" sx={{ flex: 1, pr: 1 }}>
                                                {task.title}
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEditTask(task)}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleDeleteClick(task)}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </Box>

                                        {task.description && (
                                            <Typography 
                                                variant="body2" 
                                                color="text.secondary" 
                                                sx={{ 
                                                    mb: 2,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {task.description}
                                            </Typography>
                                        )}

                                        {dueDateStr && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                <Typography variant="body2" color="text.secondary">
                                                    Due: {dueDateStr}
                                                </Typography>
                                            </Box>
                                        )}

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Status:
                                            </Typography>
                                            <Chip
                                                label={task.status || 'Todo'}
                                                size="small"
                                                sx={{
                                                    backgroundColor: getStatusColor(task.status || 'Todo'),
                                                    color: 'white',
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Box>

                                        <FormControl fullWidth size="small">
                                            <InputLabel>Change Status</InputLabel>
                                            <Select
                                                value={task.status || 'Todo'}
                                                label="Change Status"
                                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                            >
                                                <MenuItem value="Todo">Todo</MenuItem>
                                                <MenuItem value="InProgress">In Progress</MenuItem>
                                                <MenuItem value="Completed">Completed</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Paper>
                                );
                            })}
                        </Box>
                    </Box>
                )}
            </Container>

            {/* Create/Edit Task Modal */}
            <CreateTaskModal
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditingTask(null);
                }}
                onSubmit={handleTaskSubmit}
                editingTask={editingTask}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleDeleteCancel}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>Delete Task</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete "{taskToDelete?.title}"? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button 
                        onClick={handleDeleteCancel} 
                        disabled={deleting}
                        sx={{ textTransform: 'none' }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleDeleteConfirm} 
                        variant="contained" 
                        color="error"
                        disabled={deleting}
                        sx={{ textTransform: 'none' }}
                    >
                        {deleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ProjectDetailPage;