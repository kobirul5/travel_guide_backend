
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { globalService } from './global.service';
import httpStatus from 'http-status';

const getAllGlobals = catchAsync(async (req, res) => {

  const keyword = req.query.search;
  console.log(keyword);

  const result = await globalService.globalSearch(keyword as string);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Globals fetched successfully!',
    data: result,
  });
});


// const getSingle = catchAsync(async (req, res) => {
//   const  { id, type } = req.body;
//   const result = await globalService.getSingleGlobal({id, type});
//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: 'Global fetched successfully!',
//     data: result,
//   });
// });


export const globalController = {

  getAllGlobals,
 
};