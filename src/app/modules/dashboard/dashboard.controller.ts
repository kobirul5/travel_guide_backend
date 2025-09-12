
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { dashboardService } from './dashboard.service';
import httpStatus from 'http-status';


const getAllDashboards = catchAsync(async (req, res) => {
  const result = await dashboardService.getAll();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Dashboards fetched successfully!',
    data: result,
  });
});


const saveVisitor = catchAsync(async (req, res) => {
  const result = await dashboardService.saveVisitor();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Visitor saved successfully!',
    data: result,
  });
});

export const dashboardController = {

  getAllDashboards,
  saveVisitor

};