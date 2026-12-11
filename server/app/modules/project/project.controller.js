const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { ProjectService } = require('./project.service');

const getProjects = asyncHandler(async (_req, res) => {
  const data = await ProjectService.getProjectItems();
  sendResponse(res, { data });
});

const createProject = asyncHandler(async (req, res) => {
  const data = await ProjectService.createProjectItem(req.body);
  sendResponse(res, { statusCode: 201, message: 'Portfolio project added', data });
});

const updateProject = asyncHandler(async (req, res) => {
  const data = await ProjectService.updateProjectItem(req.params.id, req.body);
  sendResponse(res, { message: 'Portfolio project updated', data });
});

const deleteProject = asyncHandler(async (req, res) => {
  const data = await ProjectService.deleteProjectItem(req.params.id);
  sendResponse(res, { message: 'Project removed', data });
});

const ProjectController = { getProjects, createProject, updateProject, deleteProject };

module.exports = { ProjectController };
