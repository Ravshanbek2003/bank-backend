import { ReasonPhrases, StatusCodes } from 'http-status-codes'

import { NextFunction, Request, Response } from 'express'

import { HttpException } from './http.exception'

export const errorMiddleware = (
   error: HttpException | Error,
   req: Request,
   res: Response,
   next: NextFunction,
): any => {
   // Handle HttpException
   if (error instanceof HttpException) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR
      const statusMsg = error.statusMsg || ReasonPhrases.INTERNAL_SERVER_ERROR
      const msg = error.msg || error.message || ReasonPhrases.GATEWAY_TIMEOUT

      // Log error for debugging (but don't crash the server)
      if (statusCode >= 500) {
         console.error('Server Error:', {
            statusCode,
            statusMsg,
            msg,
            stack: error.stack,
            url: req.url,
            method: req.method,
         })
      }

      return res.status(statusCode).json({
         success: false,
         error: {
            statusCode,
            statusMsg,
            msg,
         },
      })
   }

   // Handle generic errors
   const statusCode = StatusCodes.INTERNAL_SERVER_ERROR
   const statusMsg = ReasonPhrases.INTERNAL_SERVER_ERROR
   const msg = error.message || ReasonPhrases.INTERNAL_SERVER_ERROR

   console.error('Unexpected Error:', {
      statusCode,
      statusMsg,
      msg,
      stack: error.stack,
      url: req.url,
      method: req.method,
   })

   return res.status(statusCode).json({
      success: false,
      error: {
         statusCode,
         statusMsg,
         msg,
      },
   })
}
