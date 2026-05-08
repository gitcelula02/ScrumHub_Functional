const AIService = require('../services/aiService');
const NotificationService = require('../services/notificationService');
const ChatMessage = require('../models/mongodb/ChatMessage');
const Project = require('../models/Project');
const Task = require('../models/Task');

class AIController {
    static async chat(req, res) {
        try {
            if (!req.session.userId) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }
            
            const { message, projectId } = req.body;
            
            if (!message) {
                return res.status(400).json({ success: false, message: 'Mensaje requerido' });
            }
            
            const result = await AIService.parseCommand(message, projectId, req.session.userId);
            
            if (result && result.task) {
                if (projectId) {
                    NotificationService.sendTaskAssignment(result.task.id, result.task.assignee);
                }
            }
            
            if (result && result.project) {
                NotificationService.sendProjectInvitation(
                    result.project.id,
                    req.body.email || 'test@example.com',
                    req.session.userId
                );
            }
            
            // Guardar interacción en MongoDB
            try {
                // Guardar mensaje del usuario
                await ChatMessage.saveMessage(
                    req.session.userId,
                    projectId || null,
                    'user',
                    message,
                    'user_message'
                );
                
                // Guardar respuesta de la IA
                await ChatMessage.saveMessage(
                    req.session.userId,
                    projectId || null,
                    'ai',
                    result.message,
                    result.type || 'ai_response',
                    { commandType: result.type }
                );
                
                // Limpiar mensajes antiguos (mantener solo los últimos 50 por contexto)
                await ChatMessage.cleanOldMessages(req.session.userId, projectId || null, 50);
            } catch (mongoError) {
                console.error('Error guardando historial de chat en MongoDB:', mongoError);
            }

            
            res.json({ success: true, result });
        } catch (error) {
            console.error('Error en chat IA:', error);
            res.status(500).json({ success: false, message: 'Error del servidor' });
        }
    }

    static async checkAlerts(req, res) {
        try {
            if (!req.session.userId) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }
            
            const alerts = await AIService.checkAndGenerateAlerts();
            
            for (const alert of alerts) {
                await NotificationService.sendEmail(alert.to, alert.subject, alert.message);
            }
            
            res.json({ success: true, alertsGenerated: alerts.length, alerts });
        } catch (error) {
            console.error('Error verificando alertas:', error);
            res.status(500).json({ success: false, message: 'Error del servidor' });
        }
    }

    static async getHistory(req, res) {
        try {
            if (!req.session.userId) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }

            const { projectId } = req.query;
            const history = await ChatMessage.getChatHistory(req.session.userId, projectId);

            res.json({ success: true, history });
        } catch (error) {
            console.error('Error al obtener historial de chat:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    }

    // Sugerir tareas con IA para un proyecto
    static async suggestTasks(req, res) {
        try {
            if (!req.session.userId) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }

            const { projectId, sprintGoal } = req.body;
            if (!projectId) {
                return res.status(400).json({ success: false, message: 'ProjectId requerido' });
            }

            const project = await Project.getById(projectId);
            if (!project) {
                return res.status(404).json({ success: false, message: 'Proyecto no encontrado' });
            }

            const context = project.description || project.name || '';
            const result = await AIService.generateTasks(context, sprintGoal || '');

            // Crear las tareas sugeridas automaticamente
            const createdTasks = [];
            if (result.tasks && result.tasks.length > 0) {
                for (const taskData of result.tasks) {
                    try {
                        const task = await Task.create({
                            projectId,
                            title: taskData.title,
                            description: taskData.description || '',
                            priority: taskData.priority || 'medium',
                            status: 'todo',
                            reporter: req.session.userId
                        });
                        createdTasks.push(task);
                    } catch (err) {
                        console.error('Error creating suggested task:', err.message);
                    }
                }
            }

            res.json({
                success: true,
                tasksGenerated: createdTasks.length,
                tasks: createdTasks
            });
        } catch (error) {
            console.error('Error en suggestTasks:', error);
            res.status(500).json({ success: false, message: 'Error del servidor' });
        }
    }

    // Sugerir epicas con IA para un proyecto
    static async suggestEpics(req, res) {
        try {
            if (!req.session.userId) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }

            const { projectId } = req.body;
            if (!projectId) {
                return res.status(400).json({ success: false, message: 'ProjectId requerido' });
            }

            const project = await Project.getById(projectId);
            if (!project) {
                return res.status(404).json({ success: false, message: 'Proyecto no encontrado' });
            }

            const context = project.description || project.name || '';
            const result = await AIService.generateEpics(context);

            res.json({
                success: true,
                epics: result.epics || []
            });
        } catch (error) {
            console.error('Error en suggestEpics:', error);
            res.status(500).json({ success: false, message: 'Error del servidor' });
        }
    }
}

module.exports = AIController;
